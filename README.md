# PMTC Build Readiness

An IIoT-style work order validation dashboard for oscilloscope assembly. Checks live machine health, parts inventory, and tool availability, then runs an AI verdict via Groq to determine whether a build job can proceed.

**[Try it live: https://ks-demo-build-readiness.vercel.app/](https://ks-demo-build-readiness.vercel.app/)**

## Features

- **Live machine stats** — CPU, memory, disk, temperature, and clock frequency polled every 2 seconds via `systeminformation`
- **AI build check** — sends an anonymized prompt to Groq (`llama-3.3-70b-versatile`) and returns a go / no-go / blocked verdict
- **Inventory panel** — parts and tools pulled from PostgreSQL, highlighted per selected build
- **Simulate load** — stress knob artificially raises metrics to demo warning/bad thresholds
- **Responsive layout** — full desktop dashboard or tabbed mobile view, switched in CSS
- **QR code** — scan from the sidebar to open the app on your phone
- **Theme switcher** — dark (default) and light mode
- **Privacy** — all product, part, and tool names are tokenized before leaving your network; the AI only ever sees opaque identifiers like `PRODUCT_0001`

## Tech stack

| Layer | What |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) |
| UI | React 19, Tailwind CSS v4, Roboto (Google Fonts) |
| Database | PostgreSQL via `postgres` npm package |
| AI | Groq API — `llama-3.3-70b-versatile` (Ollama also supported) |
| System metrics | `systeminformation` |

---

## Prerequisites

- Node.js 20+
- PostgreSQL 14+
- A [Groq API key](https://console.groq.com) (free tier works fine)

---

## Local setup

### 1. Install dependencies

```bash
npm install
```

### 2. Create the database

```bash
# Create a new PostgreSQL database
createdb pmtc_build_readiness

# Run the schema + seed
psql -d pmtc_build_readiness -f scripts/seed.sql
```

If your PostgreSQL user requires a password or you're connecting to a remote host:

```bash
psql -h localhost -U youruser -d pmtc_build_readiness -f scripts/seed.sql
```

### 3. Create `.env.local`

Create a `.env.local` file in the project root with the following:

```env
# PostgreSQL connection string
# Peer auth (local socket, no password):
DATABASE_URL=postgres://youruser@localhost/pmtc_build_readiness

# TCP auth (password required):
DATABASE_URL=postgres://youruser:yourpassword@localhost/pmtc_build_readiness

# Groq API key
GROQ_API_KEY=gsk_...

# URL encoded into the QR code (defaults to http://localhost:3000)
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Set to "true" to skip live machine metrics (required for cloud deploys)
DEMO_MODE=false
```

### 4. Start the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Accessing from your phone (LAN)

To scan the QR code and open the app on a phone on the same network, bind the server to all interfaces and update the QR URL.

```bash
npm run dev -- -H 0.0.0.0
```

In `.env.local`, set `NEXT_PUBLIC_APP_URL` to your machine's LAN IP:

```env
NEXT_PUBLIC_APP_URL=http://192.168.x.x:3000
```

If you're accessing from another machine (not `localhost`), add that IP to `allowedDevOrigins` in `next.config.ts` to prevent HMR websocket errors:

```ts
const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.x.x"],
};
```

### WSL2 extra steps

WSL2 doesn't forward ports to Windows automatically. Run these in PowerShell (Admin), replacing `172.x.x.x` with your WSL2 IP (find it with `ip addr` inside WSL):

```powershell
# Forward port from Windows to WSL2
netsh interface portproxy add v4tov4 listenport=3000 listenaddress=0.0.0.0 connectport=3000 connectaddress=172.x.x.x

# Allow through Windows Firewall
netsh advfirewall firewall add rule name="WSL2 port 3000" dir=in action=allow protocol=TCP localport=3000
```

---

## Environment variables

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `GROQ_API_KEY` | Yes (unless using Ollama) | Groq API key |
| `NEXT_PUBLIC_APP_URL` | No | URL encoded into the QR code. Defaults to `http://localhost:3000` |
| `DEMO_MODE` | No | Set to `"true"` to return hardcoded machine stats instead of live readings |
| `AI_PROVIDER` | No | Set to `"ollama"` to use a local Ollama instance instead of Groq |
| `OLLAMA_MODEL` | No | Ollama model name. Defaults to `phi3:mini` |

---

## Using Ollama instead of Groq

If you have [Ollama](https://ollama.com) running locally:

```env
AI_PROVIDER=ollama
OLLAMA_MODEL=phi3:mini   # or any model you have pulled
```

The app sends requests to `http://localhost:11434`. No API key needed.

---

## Deploying to Vercel

1. Push the repo to GitHub and import it in Vercel.
2. Add environment variables in the Vercel dashboard:
   - `DATABASE_URL` — connection string to a hosted PostgreSQL instance (e.g. Neon, Supabase)
   - `GROQ_API_KEY`
   - `NEXT_PUBLIC_APP_URL` — your Vercel deployment URL
   - `DEMO_MODE=true` — **required**: Vercel cannot read live hardware metrics, so this bypasses `systeminformation` calls that would time out in a serverless environment
3. Run `scripts/seed.sql` against your hosted database once to populate the tables.

---

## Project structure

```
app/
  api/
    ai-check/   POST — anonymizes build data, calls Groq, returns verdict
    machine/    GET  — live CPU / mem / disk / temp / freq via systeminformation
    parts/      GET / PATCH — parts inventory from PostgreSQL
    tools/      GET  — tools from PostgreSQL
  layout.tsx    Root layout, fonts
  page.tsx      All state lives here; renders Desktop or Mobile dashboard
components/
  Dashboard.tsx       3-column desktop layout
  MobileDashboard.tsx Tabbed mobile layout
  MachineBar.tsx      Live stats bar (desktop + mobile variants)
  BuildList.tsx       Build selector, run button, QR code
  InventoryPanel.tsx  Parts and tools with per-build highlighting
  OutputPanel.tsx     AI verdict + tokenized prompt debug panel
  ThemeToggle.tsx     Dark/light toggle
lib/
  ai.ts           Groq / Ollama call
  anonymize.ts    Token map — replaces real names before sending to AI
  db.ts           PostgreSQL client
  thresholds.ts   Status thresholds and labels
scripts/
  seed.sql        Creates tables and seeds parts + tools
types/
  index.ts        Shared TypeScript types and BUILDS constant
```
