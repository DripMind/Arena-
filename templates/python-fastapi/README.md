# Template — Python FastAPI / Script

Point de départ pour une **API** (FastAPI) ou un **script** Python avec tests.

## Utiliser ce template

```bash
cp -r templates/python-fastapi projects/mon-api
cd projects/mon-api
python3 -m venv venv && source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000   # http://localhost:8000/docs
python main.py                          # mode script
pytest -q                               # tests
```

## Contenu

- `main.py` — endpoints `GET /`, `GET /health`, `POST /items` (validation Pydantic).
- `test_main.py` — 4 tests (TestClient).
- `requirements.txt` — FastAPI, Uvicorn, Pydantic, pytest, httpx.

## Aller plus loin

- Copier `.env.example` en `.env` (jamais committer `.env`).
- Ajouter CORS, routers (`app.include_router`), base de données si nécessaire.

## Vérifier avant commit

```bash
python -m compileall -q . && pytest -q
```
