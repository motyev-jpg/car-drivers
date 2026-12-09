# Architecture: Car Trip Registration

A static page hosted on GitHub Pages. When someone sends the form, it calls a Google Apps Script Web App, which adds a row to a Google Sheet in Google Drive. There is no other server.

## Components

| Component | Where | Role |
|---|---|---|
| `index.html` | GitHub Pages (`motyev-jpg.github.io/car-drivers`) | Shows the form, checks the input and sends it as JSON |
| `apps-script/Code.gs` | Google Apps Script Web App (runs as owner, access: Anyone) | Checks and cleans the input, then adds a row with a timestamp |
| Google Sheet "רישום נסיעות" | Google Drive folder | Stores the trips. Columns: date & time, name, destination |
| `localStorage` | User's browser | Remembers the driver's name for the next visit |

## Page flow

```mermaid
flowchart TD
    A([User opens page]) --> B{Name saved in localStorage?}
    B -- Yes --> C[Pre-fill name field]
    B -- No --> D[Empty form]
    C --> E[User enters destination and clicks Send]
    D --> E
    E --> F{Name and destination filled?}
    F -- No --> G[Show error: fill name and destination]
    G --> E
    F -- Yes --> H{SCRIPT_URL configured?}
    H -- No --> I[Show error: page not connected]
    H -- Yes --> J[Disable button, show 'sending...']
    J --> K[POST JSON to Apps Script<br/>Content-Type: text/plain]
    K --> L{Response ok?}
    L -- Yes --> M[Save name to localStorage<br/>Clear destination<br/>Show success]
    L -- No / network error --> N[Show error: try again]
    M --> O[Enable button]
    N --> O
```

## Server flow (Apps Script `doPost`)

```mermaid
flowchart TD
    A([POST received]) --> B[Acquire script lock, wait up to 10s]
    B --> C[Parse JSON body]
    C --> D[Trim and limit length:<br/>name ≤ 100, destination ≤ 200]
    D --> E{Both fields present?}
    E -- No --> F["Return {ok:false, error:'missing fields'}"]
    E -- Yes --> G[Open sheet by SHEET_ID]
    G --> H[Timestamp in Asia/Jerusalem<br/>dd/MM/yyyy HH:mm]
    H --> I["appendRow: time, 'name, 'destination"]
    I --> J["Return {ok:true}"]
    C -. exception .-> K["Return {ok:false, error}"]
    G -. exception .-> K
    F --> L[Release lock]
    J --> L
    K --> L
```

## Request sequence

```mermaid
sequenceDiagram
    actor U as User
    participant P as index.html (GitHub Pages)
    participant S as Apps Script Web App
    participant G as Google Sheet

    U->>P: Fill name + destination, click Send
    P->>S: POST /exec {name, destination} (text/plain)
    S->>S: Lock, validate, sanitize
    S->>G: appendRow([time, name, destination])
    G-->>S: OK
    S-->>P: 302 redirect → googleusercontent.com
    P->>S: GET redirected URL (followed by fetch)
    S-->>P: {"ok": true}
    P-->>U: "The trip was recorded"
```

## Design notes

- **`text/plain` content type:** this keeps the request "simple" in CORS terms, so the browser sends no preflight `OPTIONS`. Apps Script does not answer `OPTIONS`.
- **Script lock:** two drivers can send at the same moment. The lock makes `appendRow` calls run one after the other.
- **`'` prefix:** a leading apostrophe makes the sheet store the value as text. Input that starts with `=`, `+`, `-` or `@` is never run as a formula.
- **Security:** the Web App URL is public, in the repo and in the page. Anyone who has it can add rows, but no one can read the sheet through it. To limit access, add a shared token check in `doPost`, or set the Web App's access to "Anyone with Google account".
- **Redeploying:** after any change to `Code.gs`, publish a new version under **Deploy > Manage deployments > Edit > New version**. This keeps the same `/exec` URL.
