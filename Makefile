# Bac à Sable Universel — tâches courantes (make <cible>)
SHELL := /bin/bash
PY    := python3

.PHONY: help install-dev serve test test-py test-node check manifest clean

help: ## Affiche cette aide
	@grep -E '^[a-zA-Z_-]+:.*?## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "} {printf "  \033[36m%-14s\033[0m %s\n", $$1, $$2}'

install-dev: ## Installe les dépendances de développement (Python)
	$(PY) -m pip install --upgrade pip
	$(PY) -m pip install -r templates/python-fastapi/requirements.txt -r templates/python-cli/requirements.txt

serve: ## Sert la démo hello-arena sur http://localhost:8080
	cd projects/hello-arena && $(PY) -m http.server 8080

test-py: ## Lance pytest sur tout le dépôt
	$(PY) -m pytest projects templates shared_utils -q

test-node: ## Lance node --test sur le template Node.js
	cd templates/nodejs-app && npm test --if-present

test: test-py test-node ## Lance tous les tests

check: ## Vérifications CI locales : syntaxe, JSON, manifeste
	$(PY) -m compileall -q projects templates shared_utils
	find . -path ./node_modules -prune -o -name '*.js' -print0 | xargs -0 -r -n1 node --check
	$(PY) -c "import json,pathlib; [json.loads(p.read_text(encoding='utf-8')) for p in pathlib.Path('.').rglob('*.json') if 'node_modules' not in p.parts and '.git' not in p.parts]; print('JSON OK')"
	$(PY) projects/hello-arena/generate_manifest.py --check

manifest: ## Régénère projects.json (après ajout/suppression de projet)
	$(PY) projects/hello-arena/generate_manifest.py

clean: ## Supprime caches et artefacts Python
	find . -type d -name __pycache__ -not -path "./.git/*" -exec rm -rf {} + 2>/dev/null || true
	rm -rf .pytest_cache templates/nodejs-app/node_modules
	@echo "Nettoyage terminé."
