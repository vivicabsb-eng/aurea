/* eslint-disable @typescript-eslint/no-explicit-any */
import { streamText, generateText } from 'ai';
import { getAgentInfo, getModelProvider } from '@/lib/agents';
import { addAgentMemory } from '@/lib/memory';
import { tools as allTools } from '@/lib/tools';
import { logUsage } from '@/lib/usage';
import { saveSession, getSession } from '@/lib/sessions';
import fs from 'fs';
import path from 'path';

const DEBUG_FILE = path.join(process.cwd(), 'tmp', 'api_debug.log');
function debugLog(msg: string) {
    try {
        const dir = path.dirname(DEBUG_FILE);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        fs.appendFileSync(DEBUG_FILE, `[${new Date().toISOString()}] ${msg}\n`);
    } catch { }
}

function getAgentTools(agentSkills: string[]) {
    const activeTools: Record<string, any> = {};
    if (agentSkills.includes('all') || agentSkills.includes('todoist')) {
        activeTools.get_todo_tasks = (allTools as any).get_todo_tasks;
        activeTools.add_todo_task = (allTools as any).add_todo_task;
    }
    if (agentSkills.includes('all') || agentSkills.includes('google-calendar')) {
        activeTools.get_calendar_events = (allTools as any).get_calendar_events;
        activeTools.add_calendar_event = (allTools as any).add_calendar_event;
    }
    if (agentSkills.includes('all') || agentSkills.includes('astrology')) {
        activeTools.get_astrology_data = (allTools as any).get_astrology_data;
    }
    if (agentSkills.includes('all') || agentSkills.includes('filesystem')) {
        activeTools.list_files = (allTools as any).list_files;
        activeTools.read_file = (allTools as any).read_file;
        activeTools.write_file = (allTools as any).write_file;
    }
    if (agentSkills.includes('all') || agentSkills.includes('web-search')) {
        activeTools.web_search = (allTools as any).web_search;
    }
    if (agentSkills.includes('all') || agentSkills.includes('n8n') || agentSkills.includes('automation')) {
        activeTools.n8n_trigger = (allTools as any).n8n_trigger;
    }
    if (agentSkills.includes('all') || agentSkills.includes('nanoclaw')) {
        activeTools.nanoclaw_action = (allTools as any).nanoclaw_action;
    }
    if (agentSkills.includes('all') || agentSkills.includes('shared-tasks') || agentSkills.includes('automation')) {
        activeTools.manage_shared_tasks = (allTools as any).manage_shared_tasks;
    }
    return activeTools;
}

export async function handleAgentChat({
    agentName,
    messages,
    sessionId = 'default-session',
    isTelegramBot = false,
    userId = 'vivi',
    intent
}: {
    agentName: string;
    messages: any[];
    sessionId?: string;
    isTelegramBot?: boolean;
    userId?: string;
    intent?: string;
}) {
    try {
        debugLog(`[Chat Engine] Starting ${agentName} (Session: ${sessionId})`);

        const agent = await getAgentInfo(agentName, intent);
        const tools = getAgentTools(agent.skills);
        const systemPrompt = `${agent.persona}\n\nKNOWLEDGE BASE:\n${agent.knowledge}`;

        const providerStr = agent.config.provider || 'google';
        const modelStr = agent.config.model || 'gemini-2.0-flash';
        const temperature = agent.config.temperature ?? 0.7;
        const finalMaxTokens = agent.config.max_tokens ?? 1000;

        const provider = getModelProvider(providerStr);
        const modelInstance = provider(modelStr);

        const lastMessage = messages[messages.length - 1]?.content || '';

        if (isTelegramBot) {
            debugLog(`[Chat Engine] ${agentName} using generateText (Telegram)`);
            const { text, usage } = (await generateText({
                model: modelInstance,
                messages,
                system: systemPrompt,
                temperature,
                maxTokens: finalMaxTokens,
                tools,
                maxSteps: 5,
            } as any)) as any;

            await logUsage({ agentId: agentName, model: modelStr, tokens: usage.totalTokens });
            await addAgentMemory(agentName, userId, `User: ${lastMessage} \n${agentName}: ${text}`);

            const sess = await getSession(sessionId);
            if (sess) {
                sess.messages.push({ role: 'assistant', content: text, agentId: agentName, timestamp: new Date().toISOString() });
                await saveSession(sess);
            }

            return { text, agentId: agentName };
        } else {
            debugLog(`[Chat Engine] ${agentName} using streamText (Web)`);
            const result = streamText({
                model: modelInstance,
                messages,
                system: systemPrompt,
                temperature,
                maxTokens: finalMaxTokens,
                tools,
                maxSteps: 5,
                onFinish: async ({ text, usage }: any) => {
                    try {
                        debugLog(`[Chat Engine] ${agentName} finished streaming. Tokens: ${usage.totalTokens}`);
                        await logUsage({ agentId: agentName, model: modelStr, tokens: usage.totalTokens });
                        await addAgentMemory(agentName, userId, `User: ${lastMessage} \n${agentName}: ${text}`);

                        const sess = await getSession(sessionId);
                        if (sess) {
                            sess.messages.push({ role: 'assistant', content: text, agentId: agentName, timestamp: new Date().toISOString() });
                            await saveSession(sess);
                        }
                    } catch (e) {
                        console.error("[Chat Engine] onFinish error:", e);
                        debugLog(`[Chat Engine Error] onFinish for ${agentName}: ${e instanceof Error ? e.message : String(e)}`);
                    }
                }
            } as any);

            // Use toDataStreamResponse for better compatibility with useChat data features
            return { response: (result as any).toDataStreamResponse(), agentId: agentName };
        }
    } catch (error: any) {
        const errMsg = error.message || String(error);
        console.error(`[Chat Engine Error] ${agentName}:`, error);
        debugLog(`[Chat Engine Error] ${agentName}: ${errMsg}`);

        // FALLBACK LOGIC
        try {
            const agent = await getAgentInfo(agentName, intent);
            if (agent.config.fallback) {
                console.log(`[Chat Engine Fallback] Attempting fallback for ${agentName}...`);
                debugLog(`[Chat Engine Fallback] Attempting fallback for ${agentName} via ${agent.config.fallback.provider}...`);

                const fbProviderStr = agent.config.fallback.provider;
                const fallbackModelStr = agent.config.fallback.model;

                const fbProvider = getModelProvider(fbProviderStr);
                const fbModel = fbProvider(fallbackModelStr);
                const systemPrompt = `${agent.persona}\n\nKNOWLEDGE BASE:\n${agent.knowledge}`;
                const temperature = agent.config.temperature ?? 0.7;

                if (isTelegramBot) {
                    const { text, usage } = (await generateText({
                        model: fbModel,
                        messages,
                        system: systemPrompt,
                        temperature,
                        maxTokens: 1000,
                    } as any)) as any;
                    await logUsage({ agentId: agentName, model: fallbackModelStr, tokens: usage.totalTokens });
                    return { text, agentId: agentName };
                } else {
                    const result = streamText({
                        model: fbModel,
                        messages,
                        system: systemPrompt,
                        temperature,
                        maxTokens: 1000,
                        onFinish: async ({ text, usage }: any) => {
                            try {
                                debugLog(`[Chat Engine Fallback] ${agentName} finished fallback streaming.`);
                                await logUsage({ agentId: agentName, model: fallbackModelStr, tokens: usage.totalTokens });
                                const sess = await getSession(sessionId);
                                if (sess) {
                                    sess.messages.push({ role: 'assistant', content: text, agentId: agentName, timestamp: new Date().toISOString() });
                                    await saveSession(sess);
                                }
                            } catch (e) { }
                        }
                    } as any);
                    return { response: (result as any).toDataStreamResponse(), agentId: agentName };
                }
            }
        } catch (fbError: any) {
            console.error(`[Chat Engine] Fallback CRITICAL fail for ${agentName}:`, fbError);
            debugLog(`[Chat Engine] Fallback CRITICAL fail for ${agentName}: ${fbError.message}`);
        }

        const fallbackText = `Estou com dificuldade de conexão agora (Erro: ${errMsg.substring(0, 50)}). Vamos tentar de novo?`;
        if (isTelegramBot) {
            return { text: fallbackText, agentId: agentName };
        } else {
            return {
                text: fallbackText,
                agentId: agentName
            };
        }
    }
}
