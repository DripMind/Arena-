"""Template Python — API FastAPI / script.

Lancer l'API :  uvicorn main:app --reload --port 8000
Lancer en script: python main.py
Tester :         pytest -q
"""

from __future__ import annotations

import uvicorn
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI(
    title="Template FastAPI — Bac à Sable Universel",
    version="1.0.0",
    description="Template minimal : deux endpoints + un appel POST validé.",
)


class Item(BaseModel):
    name: str
    quantity: int = 1


@app.get("/")
def root() -> dict:
    return {"message": "Bonjour depuis le Bac à Sable Universel", "status": "ok"}


@app.get("/health")
def health() -> dict:
    return {"status": "healthy"}


@app.post("/items", status_code=201)
def create_item(item: Item) -> dict:
    return {"created": item.model_dump()}


if __name__ == "__main__":
    print("Mode script : endpoints disponibles -> /, /health, POST /items")
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
