# Rafiki Architecture Migration Plan

## Goal
Migrate from a single Python script to a scalable **Next.js + Vercel AI SDK** architecture supporting multiple isolated AI agents, a premium dashboard, MCP tool integration, and semantic memory via Mem0.

## Decisions
- **Hosting:** Local for dev → Vercel for production.
- **Dashboard:** Premium tarot-inspired Light/Pastel mode (Sun symbols, Mandalas), with streaming chat and agent switcher.
- **Multi-Provider:** OpenRouter (para o "Best-in-Class" global) + Google AI Studio (para escala e janelas de contexto gigantes).
- **Backend:** Next.js API routes (single deployable project).
- **Memory:** Mem0 for semantic retrieval and fact extraction.
- **Tools:** MCP servers for standardized integrations.
- **Computer Control:** NanoClaw for secure, sandboxed PC actions (Stark + Dr. Estranho).

---

## Multi-Agent Roster

| Agent | Role | LLM Model | Provider | Skills |
|---|---|---|---|---|
| 🧙 **Dr. Estranho** | Supervisor, Judge, Hermetic Master | Claude 3.7 Sonnet (Audit) + Gemini 3.1 Pro (Planning) | OpenRouter + Google AI Studio | ALL MCPs + agent logs |
| 🌙 **Rafiki** | Astrologer + Executive Assistant | Gemini 2.0 Flash | Google AI Studio | `astrology`, `google-calendar`, `todoist` |
| ⚡ **Stark** | IT Engineer + Automation | Claude 3.7 Sonnet | OpenRouter | `n8n`, `filesystem`, `web-search`, `nanoclaw` |
| 🧸 **Molly** | Maternity Assistant | Gemini 2.0 Flash | Google AI Studio | `google-calendar`, `todoist`, `web-search` |
| 💰 **Uncle Duck** | Financial Intelligence | Gemini 3.1 Pro (Lógica de Prosperidade) | Google AI Studio | `filesystem`, `web-search` |
| 🎩 **Alfred** | Project Manager (TDAH Support) | Gemini 2.0 Flash | Google AI Studio | `todoist`, `google-calendar`, `web-search`, `n8n` |

| Skill | LLM | Purpose | Trigger |
|---|---|---|---|
| **Supervisor/Judge** | Claude 3.7 Sonnet | O ápice do raciocínio agêntico e ética para auditar outros agentes. | Revisão diária + On-demand |
| **Hermetic Master** | Gemini 3.1 Pro (Google) | O melhor do Google para orquestração e estudos complexos. | Quando o tema é ocultismo/estudos |

```json
// agents/dr-estranho/config.json
{
  "skills": {
    "supervisor": {
      "provider": "openrouter",
      "model": "anthropic/claude-3.7-sonnet",
      "api_key_env": "OPENROUTER_API_KEY",
      "temperature": 0.3,
      "max_tokens": 4000
    },
    "hermetic": {
      "provider": "google",
      "model": "gemini-3.1-pro-preview",
      "api_key_env": "GOOGLE_API_KEY",
      "temperature": 0.7,
      "max_tokens": 8000
    }
  },
  "fallback": {
    "provider": "google",
    "model": "gemini-2.0-pro-exp-02-05",
    "api_key_env": "GOOGLE_API_KEY"
  }
}
```

### Estimativa de Custo Mensal (Uso pessoal denso)

Como o Google (Flash e Pro) já está coberto pela sua assinatura **Google One**, seu custo variável será apenas no OpenRouter pelo uso do Claude.

| Provedor/Modelo | Custo Fixo | Custo Variável (Estimado ~50 msg/dia) |
|---|---|---|
| **Google AI Studio (Gemini 3.1 Pro / 2.0 Flash)** | Já incluso no seu Google One | **R$ 0,00** |
| **OpenRouter (Claude 3.7 Sonnet - Stark e Supervisor)** | R$ 0,00 | **R$ 5,00 - R$ 15,00/mês** |
| **TOTAL ESTIMADO** | **Custo do seu Plano Google** | **~R$ 15,00/mês em créditos OpenRouter** |

**Por que o Claude via OpenRouter?** Porque ele é o único que bate o Google em tarefas puras de programação (Stark) e em seguir instruções éticas rígidas (Supervisor). Vale os poucos centavos por mensagem pela segurança e robustez do código.

---

## Agent Directory Structure

```
agents/
├── dr-estranho/                # 🧙 Supervisor + Hermetic Master (PRIORITY)
│   ├── persona.txt             # System prompt & personality
│   ├── knowledge_supervisor.txt # Audit rules, ethics, security principles
│   ├── knowledge_hermetic.txt  # Occultism, hermetism, spirituality
│   ├── skills.json             # ALL MCP servers + agent-logs
│   ├── config.json             # Dual-LLM config (GPT-4o + Kimi K2)
│   └── docs/                   # Hermetic texts, ethical frameworks
│
├── rafiki/                     # 🌙 Executive + Astrologer
│   ├── persona.txt
│   ├── knowledge.txt
│   ├── skills.json             # ["todoist", "google-calendar", "astrology"]
│   ├── config.json             # Groq Llama 3.3 70B
│   └── docs/
│       ├── mapa_astral_vivi.txt
│       └── ...
│
├── stark/                      # ⚡ IT & Automation Engineer
│   ├── persona.txt
│   ├── knowledge.txt
│   ├── skills.json             # ["n8n", "filesystem", "web-search", "nanoclaw"]
│   ├── config.json             # OpenAI GPT-4o mini
│   └── docs/
│
├── molly/                      # 🧸 Maternity Assistant
│   ├── persona.txt
│   ├── knowledge.txt
│   ├── skills.json             # ["google-calendar", "todoist", "web-search"]
│   ├── config.json             # Google Gemini 2.0 Flash
│   └── docs/
│
├── tio-patinhas/               # 💰 Financial Intelligence
│   ├── persona.txt
│   ├── knowledge.txt
│   ├── skills.json             # ["filesystem", "web-search"]
│   ├── config.json             # OpenAI GPT-4o mini
│   └── docs/
│
└── alfred/                     # 🎩 Project Manager
    ├── persona.txt
    ├── knowledge.txt
    ├── skills.json             # ["todoist", "google-calendar", "web-search", "n8n"]
    ├── config.json             # Groq Llama 3.3 70B
    └── docs/
```

| File | Purpose |
|---|---|
| `persona.txt` | Personality and behavioral rules. Always loaded in full as system prompt. |
| `knowledge.txt` | Domain knowledge seeded into Mem0 on first load. |
| `knowledge_*.txt` | Domain-specific knowledge files (Dr. Estranho has multiple). |
| `skills.json` | Which MCP servers this agent can connect to. |
| `config.json` | LLM provider/model, temperature, max_tokens, fallback config. |
| `docs/` | Reference files. Ingested into Mem0 for semantic search. |

---

## Phase 1 — Foundation + Dr. Estranho
> **Goal:** Get a working Next.js app with **Dr. Estranho as the first agent** (supervisor), Rafiki as the second, streaming chat from the dashboard, and Telegram still functional.

### What we build:
- [ ] Initialize **Next.js project** with App Router.
- [ ] Install **Vercel AI SDK** (`ai` package + `@ai-sdk/openai`, `@ai-sdk/groq` providers).
- [ ] Create `agents/dr-estranho/` folder with `persona.txt`, `knowledge_supervisor.txt`, `knowledge_hermetic.txt`, `config.json`.
- [ ] Create `agents/rafiki/` folder with `persona.txt`, `knowledge.txt`, `config.json`.
- [ ] Build **API route** `POST /api/agent/[name]/chat` — reads agent config, loads persona, calls LLM via AI SDK.
- [ ] Support **dual-LLM routing** for Dr. Estranho (detect intent → route to supervisor or hermetic model).
- [ ] Build **API route** `GET /api/agents` — lists available agents.
- [ ] Build **dashboard chat page** — streaming chat UI using `useChat` hook, with agent selector dropdown.
- [ ] Apply **premium tarot-inspired dark-mode** design system.
- [ ] Refactor `rafiki_chat.py` into a **thin Telegram adapter** that forwards messages to `localhost:3000/api/agent/rafiki/chat`.

### Verification:
- Chat with Dr. Estranho via the dashboard — supervisor mode responds with audit/ethical guidance.
- Chat with Dr. Estranho about hermetism — routes to Kimi K2 for deep spiritual knowledge.
- Chat with Rafiki via the dashboard — streaming responses work.
- Chat with Rafiki via Telegram — same responses, forwarded through the API.
- Agent selector shows Dr. Estranho and Rafiki.

---

## Phase 2 — Memory (Mem0)
> **Goal:** Replace flat `.json` history and brute-force `knowledge.txt` loading with semantic memory.

### What we build:
- [ ] Install **Mem0** (`pip install mem0ai` / npm equivalent).
- [ ] On startup, **ingest `knowledge*.txt` and `docs/`** files into Mem0 under each agent's namespace.
- [ ] After each conversation, Mem0 **extracts key facts** and stores them.
- [ ] On each message, **query Mem0** for relevant chunks instead of dumping the full knowledge file.
- [ ] Keep a **short-term buffer** (last 5-10 messages in-memory) for conversational flow.
- [ ] Memory **namespaced by `agent_name + user_id`** — full isolation between agents.
- [ ] Dr. Estranho has **read access to all agent namespaces** for supervision.

### Verification:
- Add an astral map file to `agents/rafiki/docs/`, ask Rafiki about it → returns relevant info without seeing the full file.
- Have a long conversation, then ask Rafiki to recall a fact from 20 messages ago → Mem0 retrieves it.
- Confirm no memory leakage between agents (except Dr. Estranho's supervised access).
- Ask Dr. Estranho to review what Rafiki discussed today → retrieves cross-agent memory.

---

## Phase 3 — MCP Tool Integration + Remaining Agents
> **Goal:** Connect agents to external tools (Todoist, Calendar, n8n, OpenClaw) via MCP servers. Add all remaining agents.

### What we build:
- [ ] Connect **community MCP servers:** Todoist, Google Calendar, Filesystem, Web Search.
- [ ] Build **custom Astrology MCP server** (wrapping Swiss Ephemeris logic).
- [ ] Connect **n8n MCP server** for Stark and Alfred.
- [ ] Integrate **OpenClaw** as MCP server for Stark and Dr. Estranho.
- [ ] Wire `skills.json` to the Agent Manager — agent can only use MCP servers listed in its skills.
- [ ] Add **Stark** agent with persona, knowledge, and `["n8n", "filesystem", "web-search", "openclaw"]` skills.
- [ ] Add **Molly** agent with persona, knowledge, and `["google-calendar", "todoist", "web-search"]` skills.
- [ ] Add **Tio Patinhas** agent with persona, knowledge, and `["filesystem", "web-search"]` skills.
- [ ] Add **Alfred** agent with persona, knowledge, and `["todoist", "google-calendar", "web-search", "n8n"]` skills.
- [ ] Add **settings panel** in dashboard to view/edit agent skills.
- [ ] Implement **Dr. Estranho daily audit** — scheduled review of all agent actions.

**MCP servers:**

| Server | Type | Purpose | Used by |
|---|---|---|---|
| `todoist` | Community | Task management | Rafiki, Molly, Alfred |
| `google-calendar` | Community | Calendar events and scheduling | Rafiki, Molly, Alfred |
| `filesystem` | Community | Read/write local files | Stark, Tio Patinhas |
| `n8n` | Community | Create, trigger, manage n8n workflows | Stark, Alfred |
| `astrology` | Custom | Astral maps, planet positions, aspects | Rafiki |
| `web-search` | Community | Search the web | Stark, Molly, Tio Patinhas, Alfred |
| `nanoclaw` | Integration | Secure computer control (Docker/Apple Sandbox) | Stark, Dr. Estranho |
| `agent-logs` | Custom | Read logs of all agents | Dr. Estranho |

### Verification:
- Ask Rafiki "what are my tasks today?" → calls Todoist MCP, returns real tasks.
- Ask Stark "create an automation to send me a daily email" → creates an n8n workflow.
- Ask Molly "organize my week with the baby" → uses Calendar + Todoist.
- Ask Tio Patinhas "analyze my expenses this month" → reads financial files.
- Ask Alfred "what are my project deadlines?" → checks Todoist + Calendar.
- Verify Stark cannot access Todoist (not in its `skills.json`).
- Verify Dr. Estranho can audit all agent logs and cross-agent memory.

---

## Phase 4 — Production Polish
> **Goal:** Multi-provider switching, AI Gateway, Vercel deployment, and dashboard settings.

### What we build:
- [ ] Add **settings panel** in dashboard to change each agent's LLM provider/model.
- [ ] Configure **fallback providers** in `config.json` per agent.
- [ ] Deploy to **Vercel** (frontend + API routes as one project).
- [ ] Switch Telegram adapter to **webhooks** pointing to production URL.
- [ ] Enable **Vercel AI Gateway** — automatic failover, load balancing, usage tracking.
- [ ] Optional: sync `docs/` folders with **Google Drive** for mobile access.
- [ ] Implement **cost dashboard** — track token usage per agent/provider.

**Per-agent `config.json` example (standard agent):**
```json
{
  "provider": "google",
  "model": "gemini-2.0-flash",
  "api_key_env": "GOOGLE_API_KEY",
  "temperature": 0.7,
  "max_tokens": 1000,
  "fallback": {
    "provider": "google",
    "model": "gemini-1.5-flash",
    "api_key_env": "GOOGLE_API_KEY"
  }
}
```

**Supported providers:** Exclusivo Google AI Studio (Gemini Pro, Gemini Flash).

### Verification:
- Switch Rafiki from Groq to OpenAI via dashboard → confirm responses come from new model.
- Take Groq offline → AI Gateway fails over to Google automatically.
- Access dashboard and Telegram from production URL on Vercel.
- Cost dashboard shows token usage breakdown per agent.
