# Arquitetura do Sistema: Plataforma 10P (Agentic Workflow)

Este documento descreve a arquitetura alvo da aplicação 10P, projetada para transicionar de um modelo "Formulário Estático -> One-Shot Generation" para um modelo **Copiloto Híbrido (Chat-to-Form)** baseado em Agentes, refletindo a metodologia de condução socrática (*Issue Driven Path*).

---

## 1. Stack Tecnológico Principal

- **Frontend:** React + Vite (Dumb UI focada na renderização de estados e janelas de chat).
- **Backend / Orquestração:** Python + LangGraph (Gerenciamento de grafos de estado e execução dos agentes).
- **LLM Primário:** Hermes (Acessado via API, especializado em tool calling e extração).
- **Armazenamento de Estado (Checkpointer):** SQLite (Fase Inicial/Local) evoluindo para PostgreSQL (Produção).
- **Processamento de Documentos:** MarkItDown (Microsoft) para conversão de PDFs e anexos pesados em Markdown.

---

## 2. Padrão Arquitetural dos Agentes (LangGraph)

Cada "Passo" da metodologia (ex: Objetivos, DNA, Concorrência) é tratado como um Grafo/Agente independente dentro do LangGraph.
Esses agentes operam estritamente em **duas fases distintas (Nós do Grafo)**:

### Fase 1: Nó Consultor (Chat Interface)
- A interface inicia como um bate-papo.
- O agente atua como um consultor humano, aplicando a metodologia *Issue Driven Path*.
- Ele faz perguntas investigativas (uma por vez), esclarecendo sintomas e desejos vagos.
- **Otimização de Contexto (Memory Management):** Se o usuário anexar um documento longo (ex: Diagnóstico em PDF), o sistema utiliza o *MarkItDown* para converter em texto. O agente lê o arquivo, gera um **relatório sumarizado**, injeta esse resumo no `State` do LangGraph e **limpa o histórico de mensagens** inicial. Isso previne o esgotamento da janela de contexto (Token Overflow) e mantém o LLM focado e responsivo.

### Fase 2: Nó Compilador (Extração Estruturada)
- **Gatilho Humano:** O usuário tem controle total. Quando ele sente que a entrevista gerou insumos suficientes, ele clica no botão **"Compilar Informações"** no Frontend.
- O LangGraph faz o roteamento (Edge) para o nó de Compilação.
- O agente cessa a conversa e usa *Structured Outputs* ou *Tool Calling* nativo para gerar um JSON estrito com os resultados da etapa (Ex: `{"objetivo_principal": "...", "acoes": [...]}`).
- O Backend atualiza o banco de dados da aplicação com esse JSON, e o Frontend o renderiza em campos dinâmicos na tela.

---

## 3. Fluxo de Revisão e Rollback (Human-in-the-loop)

Após a Fase 2, o JSON é apresentado ao usuário em tela. 
- Se o usuário **Validar**, o status do passo é fechado e o sistema libera o próximo módulo.
- se o usuário **Solicitar Ajustes**, a arquitetura prevê um *rollback*: o LangGraph retorna o estado para a **Fase 1 (Nó Consultor)**, reativando a janela de chat. O agente recebe uma instrução de sistema oculta indicando as correções solicitadas, e a conversa é retomada pontualmente.

---

## 4. Integração de Sistema (Tools Nativas vs MCP)

- **Decisão:** Como os agentes estão intimamente ligados à regra de negócio do próprio backend, utilizaremos **Tools Nativas** do ecossistema Python (LangChain/LangGraph) em vez do padrão MCP (*Model Context Protocol*).
- **Vantagem:** Isso reduz a latência de rede, elimina overhead de infraestrutura (Servidores MCP adicionais) e facilita o acesso direto dos agentes ao banco de dados e sessão do usuário.

---

## 5. Passagem de Contexto e Chaining (Entre Passos)

- A metodologia 10P é estritamente sequencial. Passos avançados precisam do contexto de passos anteriores (ex: O Agente de Concorrência precisa saber qual é o DNA da Marca).
- Para evitar que o LLM "alucine" ou falhe ao usar uma tool de pesquisa no banco de dados, a arquitetura injeta os dados de forma determinística:
- Quando o usuário inicia o Passo 3, o Backend já lê o JSON salvo dos Passos 1 e 2 no banco de dados e **injeta-os no System Prompt (ou State)** do agente antes mesmo de ele iniciar. Isso garante que a IA tenha as informações base perfeitas sem precisar despender tokens para procurá-las ativamente.

---

## 6. Tratamento de Anexos e Multimodalidade

- Quando um usuário faz o upload de anexos (ex: DOCX, PDF), o arquivo passa pelo *MarkItDown* antes de ir para o LLM.
- **Mecanismo de Segurança:** O arquivo original (PDF puro ou imagens) será sempre armazenado localmente/bucket. Se o agente (durante o uso) detectar uma perda estrutural de informação que o texto puro não consegue cobrir (como a análise estética de um post ou um gráfico complexo), a arquitetura permitirá que o modelo utilize sua capacidade multimodal nativa (Vision) consultando o arquivo original bruto através de uma Tool dedicada.
