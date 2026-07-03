from sqlalchemy.orm import Session
from . import models

def salvar_objetivos_db(db: Session, objetivo_principal: str, objetivos_secundarios: list[str], acoes_estrategicas: list[str]):
    db_obj = models.Objetivo(
        objetivo_principal=objetivo_principal,
        objetivos_secundarios=objetivos_secundarios,
        acoes_estrategicas=acoes_estrategicas
    )
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj
