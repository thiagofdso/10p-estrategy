import os
from typing import Optional
from langchain_openai import ChatOpenAI
from langchain_core.runnables import RunnableConfig
from pydantic import BaseModel
from dotenv import load_dotenv

load_dotenv()

class AppConfig(BaseModel):
    model: str = "gpt-4o-mini"
    base_url: Optional[str] = None
    api_key: Optional[str] = None
    temperature: float = 0.1

def get_app_config(config: RunnableConfig) -> AppConfig:
    conf = config.get("configurable", {})
    return AppConfig(
        model=conf.get("model", os.getenv("OPENAI_MODEL", "gpt-4o-mini")),
        base_url=conf.get("base_url", os.getenv("OPENAI_BASE_URL")),
        api_key=conf.get("api_key", os.getenv("OPENAI_API_KEY")),
        temperature=conf.get("temperature", 0.1),
    )

def get_llm(config: AppConfig) -> ChatOpenAI:
    return ChatOpenAI(
        model=config.model,
        base_url=config.base_url,
        api_key=config.api_key,
        temperature=config.temperature,
    )
