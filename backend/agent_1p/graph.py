import json
import re
from typing import Literal
from pathlib import Path

from langgraph.graph import StateGraph, START, END
from langchain_core.messages import HumanMessage, SystemMessage, AIMessage
from langchain_core.runnables import RunnableConfig

from .state import PipelineState
from .config import get_app_config, get_llm
from ..database.database import SessionLocal
from ..database.crud import salvar_objetivos_db

def load_system_prompt() -> str:
    # Assuming standard execution from the root folder
    prompt_path = Path("prompts/1_Objetivo_Chat.md")
    if prompt_path.exists():
        return prompt_path.read_text(encoding="utf-8")
    # Fallback to backend folder if running directly inside
    prompt_path = Path("../prompts/1_Objetivo_Chat.md")
    if prompt_path.exists():
        return prompt_path.read_text(encoding="utf-8")
    return "Você é um consultor de negócios estratégico ajudando a definir os objetivos da empresa."

def analyze_file_node(state: PipelineState, config: RunnableConfig) -> dict:
    """
    Reads the converted txt file from the state and generates a diagnostic summary.
    """
    if not state.get("file_content"):
        return {}

    app_config = get_app_config(config)
    llm = get_llm(app_config)

    # Load analysis prompt
    prompt_path = Path("prompts/1_Objetivo_Analise.md")
    if not prompt_path.exists():
        prompt_path = Path("../prompts/1_Objetivo_Analise.md")

    sys_prompt = ""
    if prompt_path.exists():
        sys_prompt = prompt_path.read_text(encoding="utf-8")
    else:
        sys_prompt = "Você é um analista de dados extraindo insights de diagnósticos."

    prompt = f"{sys_prompt}\n\nCONTEÚDO DO ARQUIVO:\n{state['file_content']}"

    response = llm.invoke([HumanMessage(content=prompt)])

    return {"diagnostic_summary": response.content}

def chat_node(state: PipelineState, config: RunnableConfig) -> dict:
    """
    Conducts the iterative chat conversation.
    """
    app_config = get_app_config(config)
    llm = get_llm(app_config)

    sys_prompt = load_system_prompt()

    if state.get("diagnostic_summary"):
        sys_prompt += f"\n\nRESUMO DO DIAGNÓSTICO ENVIADO PELO USUÁRIO:\n{state['diagnostic_summary']}"

    messages = [SystemMessage(content=sys_prompt)] + state.get("messages", [])

    response = llm.invoke(messages)

    return {"messages": [response]}

def preview_node(state: PipelineState, config: RunnableConfig) -> dict:
    """
    Generates a Markdown preview of the objectives based on chat history.
    """
    app_config = get_app_config(config)
    llm = get_llm(app_config)

    # We create a prompt to format the preview
    sys_prompt = "Você é um assistente que extrai ideias de um chat e as formata em um resumo claro. Crie uma prévia estruturada em Markdown de como ficarão o Objetivo Principal, Objetivos Secundários e Ações Estratégicas com base no histórico da conversa."
    messages = [SystemMessage(content=sys_prompt)] + state.get("messages", [])

    response = llm.invoke(messages)

    # Append the preview as a message so the user can see it in chat
    return {"messages": [response], "user_action": None} # reset action after generating preview

def _strip_code_fences(text: str) -> str:
    stripped = text.strip()
    if stripped.startswith("```"):
        stripped = re.sub(r"^```[a-zA-Z0-9_-]*\n", "", stripped)
        stripped = re.sub(r"\n```$", "", stripped)
    return stripped.strip()

def _extract_json_object(text: str) -> str:
    start = text.find("{")
    end = text.rfind("}")
    if start == -1 or end == -1 or end < start:
        return text
    return text[start : end + 1]

def extraction_node(state: PipelineState, config: RunnableConfig) -> dict:
    """
    Forces the generation of a JSON with the final structure and saves it to DB.
    """
    app_config = get_app_config(config)
    llm = get_llm(app_config)

    sys_prompt = "Você deve extrair do histórico o Objetivo Principal, Objetivos Secundários (lista) e Ações Estratégicas (lista) e retornar ESTRITAMENTE em formato JSON com as chaves: 'objetivo_principal', 'objetivos_secundarios', 'acoes_estrategicas'."

    messages = [SystemMessage(content=sys_prompt)] + state.get("messages", [])

    # Check for previous errors and pass to self-correct
    errors = state.get("errors", [])
    if errors:
        messages.append(HumanMessage(content=f"Sua última resposta falhou com este erro: {errors[-1]}\nPor favor, corrija o JSON formatado e retorne apenas o JSON válido."))

    response = llm.invoke(messages)

    raw_text = response.content
    normalized = _extract_json_object(_strip_code_fences(raw_text))

    try:
        data = json.loads(normalized)
        if not isinstance(data, dict):
            raise ValueError("Resposta não é um dicionário JSON válido.")

        obj_principal = data.get("objetivo_principal", "")
        obj_sec = data.get("objetivos_secundarios", [])
        acoes = data.get("acoes_estrategicas", [])

        # Save to DB
        db = SessionLocal()
        try:
            salvar_objetivos_db(db, obj_principal, obj_sec, acoes)
        finally:
            db.close()

        return {"messages": [AIMessage(content="Dados extraídos e salvos com sucesso!")], "errors": []}
    except Exception as e:
        return {"errors": [f"Falha ao validar JSON: {str(e)}"]}

def route_start(state: PipelineState) -> Literal["analyze_file_node", "chat_node"]:
    if state.get("file_content") and not state.get("diagnostic_summary"):
        return "analyze_file_node"
    return "chat_node"

def route_after_action(state: PipelineState) -> Literal["chat_node", "preview_node", "extraction_node"]:
    action = state.get("user_action")

    if action == "extract":
        return "preview_node"
    elif action == "confirm":
        return "extraction_node"
    else: # "chat" or None
        return "chat_node"

def route_after_extraction(state: PipelineState) -> Literal["extraction_node", END]:
    if state.get("errors"):
        return "extraction_node" # Self correct
    return END

def build_graph() -> StateGraph:
    builder = StateGraph(PipelineState)

    builder.add_node("analyze_file_node", analyze_file_node)
    builder.add_node("chat_node", chat_node)
    builder.add_node("preview_node", preview_node)
    builder.add_node("extraction_node", extraction_node)

    builder.add_conditional_edges(START, route_start)

    builder.add_edge("analyze_file_node", "chat_node")

    # Wait for user input effectively means returning to the caller.
    # When user sends a message with an action, it goes through conditional edge.
    # In LangGraph without human-in-the-loop explicit interrupt, we route based on state.

    builder.add_conditional_edges("chat_node", route_after_action)
    builder.add_edge("preview_node", END) # Awaits user confirmation in the next run

    builder.add_conditional_edges("extraction_node", route_after_extraction)

    return builder

def compile_graph(checkpointer=None):
    builder = build_graph()
    return builder.compile(checkpointer=checkpointer)

graph = compile_graph()
