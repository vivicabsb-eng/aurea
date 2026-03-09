/* eslint-disable @typescript-eslint/no-explicit-any */
import { tool } from 'ai';
import { z } from 'zod';
import ical from 'ical';
import fs from 'fs';
import path from 'path';

const ICAL_URLS = [
    "https://calendar.google.com/calendar/ical/vivica.bsb%40gmail.com/public/basic.ics",
];

export const tools: any = {
    get_calendar_events: (tool as any)({
        description: 'Recupera os eventos do calendário para o dia de hoje, incluindo compromissos locais.',
        parameters: z.object({}),
        execute: async () => {
            try {
                const results: any[] = [];
                // 1. iCal Events (Consertado com a nova biblioteca ical)
                for (const url of ICAL_URLS) {
                    try {
                        const response = await fetch(url);
                        const dataText = await response.text();
                        const data = ical.parseICS(dataText);

                        for (const k in data) {
                            const ev = data[k];
                            if (ev && ev.type === 'VEVENT') {
                                results.push({
                                    summary: ev.summary,
                                    start: ev.start,
                                    type: 'ical'
                                });
                            }
                        }
                    } catch {
                        console.error("Erro ao ler iCal:", url);
                    }
                }
                // 2. Local Events
                const localPath = path.join(process.cwd(), 'data', 'calendar.json');
                if (fs.existsSync(localPath)) {
                    const localData = JSON.parse(fs.readFileSync(localPath, 'utf8'));
                    const today = new Date().toISOString().split('T')[0];
                    const localEvents = (localData.events || []).filter((e: any) => e.start.startsWith(today));
                    results.push(...localEvents.map((e: any) => ({ ...e, type: 'local' })));
                }
                return results;
            } catch {
                return "Erro ao acessar o calendário.";
            }
        },
    }),

    add_calendar_event: (tool as any)({
        description: 'Adiciona um novo compromisso ao calendário local Solaris.',
        parameters: z.object({
            summary: z.string().describe('Título do compromisso'),
            start: z.string().describe('Data e hora de início (ISO 8601, ex: 2024-03-21T14:30:00)'),
            description: z.string().optional().describe('Descrição opcional'),
        }),
        execute: async ({ summary, start, description }: { summary: string, start: string, description?: string }) => {
            try {
                const dataDir = path.join(process.cwd(), 'data');
                if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);
                const localPath = path.join(dataDir, 'calendar.json');

                let localData = { events: [] };
                if (fs.existsSync(localPath)) {
                    localData = JSON.parse(fs.readFileSync(localPath, 'utf8'));
                }

                const newEvent = {
                    id: Math.random().toString(36).substr(2, 9),
                    summary,
                    start,
                    description,
                    createdAt: new Date().toISOString()
                };

                (localData.events as any[]).push(newEvent);
                fs.writeFileSync(localPath, JSON.stringify(localData, null, 2));

                return `Compromisso registrado no Solaris: ${summary}`;
            } catch {
                return "Erro ao salvar compromisso.";
            }
        },
    }),

    get_todo_tasks: (tool as any)({
        description: 'Recupera as tarefas pendentes no Todoist.',
        parameters: z.object({}),
        execute: async () => {
            const token = process.env.TODOIST_TOKEN;
            if (!token) return "Token do Todoist não configurado.";
            try {
                const response = await fetch('https://api.todoist.com/rest/v2/tasks', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const tasks = await response.json();
                return tasks.map((t: any) => ({ id: t.id, content: t.content, due: t.due }));
            } catch {
                return "Erro ao acessar o Todoist.";
            }
        },
    }),

    add_todo_task: (tool as any)({
        description: 'Adiciona uma nova tarefa ao Todoist.',
        parameters: z.object({
            content: z.string().describe('O conteúdo da tarefa'),
            due_string: z.string().optional().describe('Data de vencimento (ex: "today", "tomorrow", "friday")'),
        }),
        execute: async ({ content, due_string }: { content: string, due_string?: string }) => {
            const token = process.env.TODOIST_TOKEN;
            if (!token) return "Token do Todoist não configurado.";
            try {
                const response = await fetch('https://api.todoist.com/rest/v2/tasks', {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ content, due_string })
                });
                const task = await response.json();
                return `Tarefa criada: ${task.content}`;
            } catch {
                return "Erro ao criar tarefa.";
            }
        },
    }),

    get_astrology_data: (tool as any)({
        description: 'Recupera o clima astral e posições planetárias de hoje.',
        parameters: z.object({}),
        execute: async () => {
            try {
                const response = await fetch('http://localhost:3000/api/astrology');
                const data = await response.json();
                return {
                    message: "Dados astrológicos recuperados.",
                    planets: data.planetPositions.map((p: any) => `${p.name} em ${p.sign}`).join(', '),
                    vibra: data.numerology.name,
                    dica: data.aureaAdvice
                };
            } catch {
                return "Erro ao acessar API de astrologia.";
            }
        },
    }),

    list_files: (tool as any)({
        description: 'Lista arquivos em um diretório específico da base de conhecimento ou pessoal.',
        parameters: z.object({
            directory: z.string().describe('O caminho relativo (ex: "agents", "docs")'),
        }),
        execute: async ({ directory }: { directory: string }) => {
            try {
                const fullPath = path.join(process.cwd(), directory);
                if (!fs.existsSync(fullPath)) return "Diretório não encontrado.";
                const files = fs.readdirSync(fullPath);
                return files.map(f => ({ name: f, isDir: fs.lstatSync(path.join(fullPath, f)).isDirectory() }));
            } catch {
                return "Erro ao listar diretório.";
            }
        }
    }),

    read_file: (tool as any)({
        description: 'Lê o conteúdo de um arquivo de texto.',
        parameters: z.object({
            filePath: z.string().describe('O caminho relativo do arquivo'),
        }),
        execute: async ({ filePath }: { filePath: string }) => {
            try {
                const fullPath = path.join(process.cwd(), filePath);
                if (!fs.existsSync(fullPath)) return "Arquivo não encontrado.";
                return fs.readFileSync(fullPath, 'utf8');
            } catch {
                return "Erro ao ler arquivo.";
            }
        }
    }),

    write_file: (tool as any)({
        description: 'Escreve ou sobrescreve conteúdo em um arquivo.',
        parameters: z.object({
            filePath: z.string().describe('Caminho relativo'),
            content: z.string().describe('Conteúdo para salvar'),
        }),
        execute: async ({ filePath, content }: { filePath: string, content: string }) => {
            try {
                const fullPath = path.join(process.cwd(), filePath);
                fs.writeFileSync(fullPath, content);
                return `Conteúdo salvo em ${filePath}`;
            } catch {
                return "Erro ao escrever arquivo.";
            }
        }
    }),

    web_search: (tool as any)({
        description: 'Realiza uma busca na web para obter informações atuais.',
        parameters: z.object({
            query: z.string().describe('A consulta de busca'),
        }),
        execute: async ({ query }: { query: string }) => {
            try {
                const key = process.env.TAVILY_API_KEY;
                if (!key) return "Tavily API Key não configurada.";
                const response = await fetch('https://api.tavily.com/search', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ api_key: key, query })
                });
                const data = await response.json();
                return JSON.stringify(data.results.slice(0, 3));
            } catch {
                return "Erro na busca web.";
            }
        }
    }),

    nanoclaw_action: (tool as any)({
        description: 'Executa uma ação de navegação web local usando NanoClaw (ex: comprar item, extrair dados complexos).',
        parameters: z.object({
            action: z.string().describe('Descrição da ação (ex: "Entrar no site X e clicar em Y")'),
            url: z.string().describe('URL inicial'),
        }),
        execute: async ({ action, url }: { action: string, url: string }) => {
            try {
                const response = await fetch('http://localhost:8000/action', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ action, url })
                });
                const data = await response.json();
                return data.result;
            } catch {
                return "NanoClaw offline ou erro na ação.";
            }
        }
    }),

    n8n_trigger: (tool as any)({
        description: 'Dispara um workflow no n8n através de um webhook ou URL de produção.',
        parameters: z.object({
            workflowId: z.string().describe('O ID ou slug do workflow no n8n'),
            payload: z.any().optional().describe('Dados extras para enviar ao workflow'),
        }),
        execute: async ({ workflowId, payload }: { workflowId: string, payload?: any }) => {
            try {
                const response = await fetch(`http://localhost:5678/webhook/${workflowId}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload || {})
                });
                return `Workflow ${workflowId} disparado. Status: ${response.status}`;
            } catch {
                return "Erro ao disparar workflow no n8n.";
            }
        }
    }),

    manage_shared_tasks: (tool as any)({
        description: 'Gerencia tarefas compartilhadas entre agentes (Mural de Aurea). Use para delegar tarefas a outros especialistas ou registrar progresso.',
        parameters: z.object({
            action: z.enum(['list', 'add', 'update', 'delete']).describe('Ação a realizar'),
            agent: z.string().optional().describe('Nome do agente (stark, aurea, etc) para a tarefa'),
            description: z.string().optional().describe('Descrição da tarefa'),
            id: z.string().optional().describe('ID da tarefa para update/delete'),
            status: z.string().optional().describe('Novo status (pendente, em progresso, concluída)'),
        }),
        execute: async ({ action, agent, description, id, status }: { action: string, agent?: string, description?: string, id?: string, status?: string }) => {
            try {
                const filePath = path.join(process.cwd(), 'data', 'shared_tasks.json');
                let data: { tasks: any[], lastUpdate: string } = { tasks: [], lastUpdate: '' };
                if (fs.existsSync(filePath)) {
                    data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
                }

                if (action === 'list') {
                    return JSON.stringify(data.tasks);
                }

                if (action === 'add' && agent && description) {
                    const newTask = {
                        id: Math.random().toString(36).substring(2, 9),
                        agent,
                        description,
                        status: 'pendente',
                        createdAt: new Date().toISOString()
                    };
                    data.tasks.push(newTask as any);
                } else if (action === 'update' && id) {
                    const task = (data.tasks as any[]).find(t => t.id === id);
                    if (task) {
                        if (status) task.status = status;
                        if (description) task.description = description;
                    }
                } else if (action === 'delete' && id) {
                    data.tasks = (data.tasks as any[]).filter(t => t.id !== id) as any;
                }

                data.lastUpdate = new Date().toISOString();
                fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
                return `Ação ${action} realizada no Mural de Tarefas.`;
            } catch {
                return "Erro ao gerenciar o Mural de Tarefas.";
            }
        }
    }),
};
