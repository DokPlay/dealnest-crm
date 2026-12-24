[Русская версия](README.ru.md)

# Dealnest

![Dealnest](docs/cover.png)

A small sales CRM for a design studio. Use one board to see what is still in negotiation, what each project is worth and which deals have closed. The demo starts with nine fictional deals.

```mermaid
flowchart LR
  A[New leads] --> B[Discovery] --> C[Proposal] --> D[Won]
  style D fill:#c6f38a,color:#183f36,stroke:#183f36
```

## Try the workflow

1. Drag **Storefront redesign** from **Proposal** to **Won**. On a touch device or with a keyboard, open the card and choose a stage instead. Any stage can be selected.
2. On the initial board, the open pipeline falls from $60,900 to $48,900 and won value rises from $28,400 to $40,400. Reload to check that the change persists.
3. Search for **Echo Grove**. Counts and whole-dollar USD totals follow the matching deals. Clear the search and use **New deal** to add your own sample.

## Run locally

Use Python 3.12–3.14 and Node.js 24. From the repository root, create a virtual environment and activate it.

```sh
python -m venv .venv
```

In PowerShell run `.\.venv\Scripts\Activate.ps1`. On macOS or Linux run `source .venv/bin/activate`. Then run the following commands.

```sh
python -m pip install -r requirements.txt
npm --prefix frontend ci
npm --prefix frontend run build
python manage.py migrate
python manage.py runserver 127.0.0.1:8000
```

Open [Dealnest](http://127.0.0.1:8000/). Django serves the React + TypeScript build and JSON API from one origin. Rebuild after frontend changes. The first migration run inserts the sample deals into local SQLite. Repeating `migrate` retains your changes.

## Checks

```sh
npm --prefix frontend test
python manage.py test
```

The tests cover filtering, totals, validation and stage changes. The HTTP test needs the frontend build and exercises asset delivery and a CSRF-protected create/edit flow on an isolated test database.

## Scope

This is a local, single-user portfolio demo with English interface text. It uses Django development settings and has no authentication or access roles. Keep it on loopback and use fictional data only.

[MIT license](LICENSE) · DokPlay
