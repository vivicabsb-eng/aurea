import fs from 'fs';
import path from 'path';
import { openai } from '@ai-sdk/openai';
import { google } from '@ai-sdk/google';
import { groq } from '@ai-sdk/groq';
import { createOpenAI } from '@ai-sdk/openai';

const SHARED_TASKS_PATH = path.join(process.cwd(), 'data', 'shared_tasks.json');

// Moonshot (Kimi) is OpenAI-compatible
const moonshot = createOpenAI({
  baseURL: 'https://api.moonshot.cn/v1',
  apiKey: process.env.MOONSHOT_API_KEY,
});

export interface UserProfile {
  name: string;
  bio?: string;
  preferences?: string;
  [key: string]: unknown;
}

export interface SharedTask {
  id: string;
  agent: string;
  description: string;
  status: 'pending' | 'in-progress' | 'completed';
  createdAt: string;
}

export interface SharedTasksData {
  tasks: SharedTask[];
}

export interface AgentConfig {
  skills?: Record<string, unknown> | string[];
  provider?: string;
  model?: string;
  temperature?: number;
  max_tokens?: number;
  fallback?: {
    provider: string;
    model: string;
  };
}

export interface AgentInfo {
  name: string;
  persona: string;
  config: AgentConfig;
  knowledge: string;
  skills: string[];
}

export function getAgentPath(name: string) {
  return path.join(process.cwd(), 'agents', name);
}

export async function getActiveProfile(): Promise<UserProfile | null> {
  try {
    const profileDir = path.join(process.cwd(), 'data', 'profiles');
    if (!fs.existsSync(profileDir)) return null;

    const files = fs.readdirSync(profileDir).filter(f => f.endsWith('.json'));
    if (files.length === 0) return null;

    // Return the first profile for now, or use an "active" flag if we add it
    const profilePath = path.join(profileDir, files[0]);
    const profile = JSON.parse(fs.readFileSync(profilePath, 'utf8')) as UserProfile;
    return profile;
  } catch (error) {
    console.error('[Agents Lib] Error reading active profile:', error);
    return null;
  }
}

export async function getAgentInfo(name: string, intent?: string): Promise<AgentInfo> {
  const agentDir = getAgentPath(name);
  const personaPath = path.join(agentDir, 'persona.txt');
  const basePersona = fs.existsSync(personaPath) ? fs.readFileSync(personaPath, 'utf8') : '';

  const configPath = path.join(agentDir, 'config.json');
  let config: AgentConfig = {};

  if (fs.existsSync(configPath)) {
    try {
      let configRaw = fs.readFileSync(configPath, 'utf8').trim();
      const lastBrace = configRaw.lastIndexOf('}');
      if (lastBrace !== -1 && lastBrace < configRaw.length - 1) {
        configRaw = configRaw.substring(0, lastBrace + 1);
      }
      config = JSON.parse(configRaw);
    } catch (e) {
      console.error(`[Agents Lib] Failed to parse config for ${name}:`, e);
    }
  }

  // Load User Context
  const profile = await getActiveProfile();
  const userContext = profile ? `\n\n[CONTEXTO DO USUÁRIO ATUAL]:\nNome: ${profile.name}\nDescrição/Identidade: ${profile.bio || 'Sem descrição'}\nPreferências: ${profile.preferences || 'Nenhuma'}` : '';

  // Load Shared Tasks (Agent Cross-Talk)
  let sharedContext = '';
  if (fs.existsSync(SHARED_TASKS_PATH)) {
    try {
      const shared: SharedTasksData = JSON.parse(fs.readFileSync(SHARED_TASKS_PATH, 'utf8'));
      if (shared.tasks && shared.tasks.length > 0) {
        sharedContext = `\n\n[MURAL DE TAREFAS COMPARTILHADO]:\n${shared.tasks.map(t => `- [${t.status}] ${t.agent}: ${t.description}`).join('\n')}\n(Você pode adicionar itens aqui pedindo a outros agentes ou registrar progresso)`;
      }
    } catch (e) {
      console.error('[Agents Lib] Error reading shared tasks:', e);
    }
  }

  // Conclave Context: Tell the agent they are in a group chat and should identify themselves if not Aurea
  const conclaveContext = name !== 'aurea' ? `\n\n[AVISO DE CONCLAVE]: Você está respondendo em um chat em grupo onde o Aurea é o anfitrião. POR FAVOR, comece sua resposta se identificando (ex: "Stark aqui. [...]") ou apenas responda de forma que sua identidade fique clara.` : '';

  const persona = basePersona + userContext + sharedContext + conclaveContext;

  let knowledge = '';
  // Load specialized knowledge for Dr. Estranho or default knowledge.txt for others
  if (name === 'dr-estranho') {
    const kPath = intent === 'hermetic'
      ? 'knowledge_hermetic.txt'
      : 'knowledge_supervisor.txt';
    knowledge = fs.readFileSync(path.join(agentDir, kPath), 'utf8');
  } else {
    const kPath = path.join(agentDir, 'knowledge.txt');
    if (fs.existsSync(kPath)) {
      knowledge = fs.readFileSync(kPath, 'utf8');
    }
  }

  let skills = [];
  const skillsPath = path.join(agentDir, 'skills.json');
  if (fs.existsSync(skillsPath)) {
    skills = JSON.parse(fs.readFileSync(skillsPath, 'utf8'));
  }

  return { name, persona, config, knowledge, skills };
}

export function getModelProvider(provider: string) {
  switch (provider) {
    case 'openai': return openai;
    case 'google': return google;
    case 'groq': return groq;
    case 'moonshot': return moonshot;
    case 'openrouter': return createOpenAI({
      baseURL: 'https://openrouter.ai/api/v1',
      apiKey: process.env.OPENROUTER_API_KEY,
    });
    default: return google; // Default to Google as it's the main ecosystem
  }
}

export async function listAgents() {
  const agentsDir = path.join(process.cwd(), 'agents');
  if (!fs.existsSync(agentsDir)) return [];

  const dirs = fs.readdirSync(agentsDir).filter(f =>
    fs.statSync(path.join(agentsDir, f)).isDirectory()
  );

  const agents = await Promise.all(dirs.map(async name => {
    try {
      const configPath = path.join(agentsDir, name, 'config.json');
      if (!fs.existsSync(configPath)) return null;

      let configRaw = fs.readFileSync(configPath, 'utf8');

      // Basic cleanup for common corruption
      configRaw = configRaw.trim();
      const lastBrace = configRaw.lastIndexOf('}');
      if (lastBrace !== -1 && lastBrace < configRaw.length - 1) {
        configRaw = configRaw.substring(0, lastBrace + 1);
      }

      const config = JSON.parse(configRaw) as AgentConfig;
      return { id: name, name: name.charAt(0).toUpperCase() + name.slice(1).replace('-', ' '), config };
    } catch (e) {
      console.error(`[Agents Lib] Error loading config for ${name}:`, e);
      return null;
    }
  }));

  return agents.filter((a): a is { id: string, name: string, config: AgentConfig } => a !== null);
}

/**
 * Identifies the best agent for a given message based on expertise keywords.
 */
export function detectTargetAgent(message: string): string | null {
  const msg = message.toLowerCase();

  // 1. Direct Name Mention (Highest Priority)
  const agentNames = {
    'stark': ['stark', 'tony'],
    'aurea': ['aurea', 'áurea', 'rafiki', 'macaco', 'mestre'],
    'alfred': ['alfred', 'mordomo'],
    'molly': ['molly', 'bruxa'],
    'uncle-duck': ['duck', 'tio patinhas', 'patinhas'],
    'dr-estranho': ['estranho', 'strange', 'doutor', 'dr.']
  };

  for (const [agentId, names] of Object.entries(agentNames)) {
    if (names.some(name => msg.includes(name))) {
      return agentId;
    }
  }

  // 2. Keyword Expertise
  const expertise: Record<string, string[]> = {
    'uncle-duck': ['dinheiro', 'finança', 'gasto', 'investimento', 'lucro', 'banco', 'cartão', 'comprar', 'preço', 'tesouro', 'economizar', 'pago', 'pagar', 'money', 'cash', 'prosperidade', 'patrimônio', 'riqueza', 'cripto', 'bitcoin', 'btc'],
    'stark': ['tecnologia', 'automação', 'código', 'computador', 'programação', 'ti', 'erro', 'bug', 'github', 'vercel', 'servidor', 'api', 'n8n', 'script', 'nanoclaw', 'hardware', 'software', 'dev', 'terminal'],
    'molly': ['bebê', 'maternidade', 'filho', 'vacina', 'fralda', 'leite', 'médico', 'saúde', 'escola', 'família', 'carinho', 'sono', 'sagrado feminino', 'bruxa', 'ciclo', 'ovulação', 'menstru', 'gestação', 'gravidez'],
    'alfred': ['projeto', 'prazo', 'agenda', 'reunião', 'compromisso', 'tarefa', 'todoist', 'organizar', 'planejar', 'mordomo', 'senhora', 'tdah', 'tempo', 'prioridade', 'foco', 'calendário', 'checklist'],
    'dr-estranho': ['auditoria', 'revisão', 'ética', 'comportamento', 'correção', 'verificar', 'analisar', 'segurança', 'proteção', 'mestre', 'hermético', 'portal', 'magia', 'astral', 'oculto', 'esotér', 'astrologia', 'tarot'],
    'aurea': ['ritual', 'conselho', 'sabedoria', 'natureza', 'espírito', 'guia'],
  };

  for (const [agentId, keywords] of Object.entries(expertise)) {
    if (keywords.some(kw => msg.includes(kw))) {
      return agentId;
    }
  }

  return 'aurea'; // Default to Aurea if no specific expertise detected
}

/**
 * Basic intent detection for Dr. Estranho.
 */
export function detectDrEstranhoIntent(message: string): 'hermetic' | 'supervisor' {
  const hermeticKeywords = [
    'hermet', 'espiritual', 'alma', 'deus', 'leis', 'vibra', 'energia',
    'mestre', 'ritual', 'occult', 'oculto', 'esotér', 'astral', 'cosmos',
    'universo', 'consciência', 'medita', 'portal', 'magia', 'hermético'
  ];
  const msg = message.toLowerCase();
  if (hermeticKeywords.some(kw => msg.includes(kw))) {
    return 'hermetic';
  }
  return 'supervisor';
}
