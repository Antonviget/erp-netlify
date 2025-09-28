# ERP – Produkcja (SPA) – Netlify

Ten pakiet zawiera gotowy **frontend ERP** (HTML/CSS/JS) oraz konfigurację Netlify.

## Szybki start (Netlify Drop)
1. Pobierz ZIP i przeciągnij folder do **app.netlify.com/drop**.
2. Lub załóż repo (GitHub/GitLab/Bitbucket) i wskaż je w Netlify (build: brak, publish: `.`).

## Pliki
- `index.html` – cała aplikacja (SPA) z logowaniem i RBAC (mock).
- `netlify.toml` – przekierowania `/* -> /index.html` (200).
- `_headers` – nagłówki bezpieczeństwa (CSP itp.).

## Uwagi produkcyjne
- Podmień `connect-src` w pliku `_headers` na URL Twojego backendu (np. `https://api.twoja-domena.pl`).
- Obecnie backend jest mockowany (localStorage). Podłączaj API przez `apiFetch('/api/...')`.
- Hash routing `#` działa bez serwera – ale redirect w `netlify.toml` zapobiega 404 na odświeżeniu.

Powodzenia!


## API (Netlify Functions)
- Endpoint bazowy: `/api` (Netlify redirect do funkcji `/.netlify/functions/api`).
- Specyfikacja: `api.yaml` (OpenAPI 3.1).
- Demo storage: **pamięć RAM** – po restarcie funkcji dane się zerują.

### Przykłady
```bash
# Logowanie (mock)
curl -X POST https://twoja-aplikacja.netlify.app/api/auth/login -H "Content-Type: application/json" -d '{"username":"demo@local","password":"x"}'

# Lista SO
curl https://twoja-aplikacja.netlify.app/api/sales/orders

# Dodanie SO
curl -X POST https://twoja-aplikacja.netlify.app/api/sales/orders -H "Content-Type: application/json" -d '{"customerId":"CUST-01","date":"2025-10-01","status":"Nowe","totalNet":1000,"currency":"PLN","lines":[{"sku":"A-100","qty":10,"price":100}]}'

# Uruchomienie MRP
curl -X POST https://twoja-aplikacja.netlify.app/api/mrp/run
```


## Role w funkcjach (ACL demo)
Nagłówek `X-Roles: <lista>` decyduje o dostępie do metod:
- GET `/sales/orders` – Sales/Viewer, POST – Sales
- GET `/purchases/orders` – Planner/Warehouse/Viewer, POST – Planner/Warehouse
- GET `/production/mo` – Production/Planner/Viewer, POST – Production/Planner
- GET `/inventory` & `/inventory/movements` – Warehouse/Planner/Viewer, POST movements – Warehouse
- POST `/mrp/run` – Planner
- GET/POST dla jakości/utrzymania/finansów/HR/CRM – wg naturalnych ról
Frontend wysyła `X-Roles` automatycznie na podstawie wybranej roli w logowaniu (mock).



## Trwałe pliki – Netlify Blobs (opcjonalnie)
Funkcja `/api/files` spróbuje użyć **Netlify Blobs**, jeśli ustawisz zmienne środowiskowe:
- `BLOB_URL` – np. `https://api.netlify.com/api/v1/blobs/blobstore/<site-id>/<bucket>/{key}` (z `{key}` w ścieżce)
- `BLOB_TOKEN` – token z uprawnieniami RW
Gdy brak zmiennych – pliki są przetrzymywane **w pamięci** (demo).

## PDF – generacja
- Faktury: `GET /api/documents/invoice/{id}` – tekstowy PDF z nagłówkiem, pozycjami i sumą.
- WZ/PZ: `GET /api/documents/movement/{MM-...}`
- Zlecenie MO: `GET /api/documents/mo/{MO-...}`

W UI:
- Faktury – przycisk **PDF** w tabelach.
- Magazyn – przycisk **PDF-WZPZ** przy ruchach.
- Produkcja – przycisk **PDF-MO** przy zleceniach.

## Workflow (zatwierdzanie)
- `POST /api/workflow/sales/{SO}/approve|reject` (rola: Sales/Admin)
- `POST /api/workflow/purchases/{PO}/approve|reject` (Planner/Warehouse/Admin)
- `POST /api/workflow/mo/{MO}/approve|reject` (Production/Planner/Admin)
- `POST /api/workflow/invoiceSales/{ID}/approve|reject` (Finance/Admin)
- `POST /api/workflow/invoicePurch/{ID}/approve|reject` (Finance/Admin)
- `POST /api/workflow/movement/{MM}/approve|reject` (Warehouse/Admin)

## Numeracja dokumentów
Automatycznie:
- WZ: `WZ/YYYY/####`
- PZ: `PZ/YYYY/####`
- FV sprzedaż: `FV/YYYY/####`
- FV zakup: `FVP/YYYY/####`


## Konfiguracja numeracji i płatności
- UI: **Menu → Numeracja & Płatności** (role: Admin do zapisu; podgląd: Viewer/Finance).
- API: 
  - `GET/POST /api/config/numbering` (Admin do POST)
  - `GET/POST /api/config/payments` (Finance/Admin do POST)

### Maski numeracji
Obsługiwane tokeny:
- `{YYYY}` – rok
- `{####}` – licznik 4-cyfrowy (z wiodącymi zerami)



## Workflow – konfiguracja
- UI: **Menu → Workflow** (Admin zapis). Wpisz role po przecinku na każdy etap.
- API: `GET/POST /api/config/workflow`

**Działanie:**  
- Dla listy kroków `[R1, R2, R3]` każdy przycisk **Zatwierdź** przechodzi do kolejnego kroku, wymagając roli `Rk` aktualnego etapu.  
- Po ostatnim kroku status = `Zatwierdzone`. **Odrzuć** resetuje etap na 0 i status `Odrzucone`.


## EPC/SEPA QR (płatności)
- Payload: `GET /api/documents/epc/{invoiceId}?format=payload`
- QR (SVG, demonstracyjny generator siatki – nie gwarantuje zgodności skanera): `GET /api/documents/epc/{invoiceId}`
- PDF faktury zawiera sekcję z payloadem EPC (tekst). Do pełnej zgodności produkcyjnej zalecam podmianę generatora na libkę QR i osadzenie obrazu XObject w PDF.
