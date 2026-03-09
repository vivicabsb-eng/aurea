/* eslint-disable @typescript-eslint/no-explicit-any */
import Memory from 'mem0ai';
import fs from 'fs';
import path from 'path';
import { db } from '@/lib/database';

let mem0Instance: Memory | null = null;

function getMem0() {
    if (mem0Instance) return mem0Instance;
    const apiKey = process.env.MEM0_API_KEY;
    if (!apiKey || apiKey === 'no-key-found') return null;

    try {
        mem0Instance = new Memory({ apiKey });
        return mem0Instance;
    } catch (e) {
        console.error("[Memory] Failed to initialize Mem0:", e);
        return null;
    }
}

export interface MemoryResult {
    id: string;
    memory: string;
    hash: string;
    metadata: Record<string, any>;
}

export interface MemoryItem {
    id: string;
    agent_id: string;
    user_id: string;
    memory: string;
    timestamp: string;
}

const LOCAL_MEMORY_PATH = path.join(process.cwd(), 'data', 'local_memory.json');

/**
 * Helper to get local memory.
 */
async function getLocalMemories(): Promise<MemoryItem[]> {
    if (!fs.existsSync(LOCAL_MEMORY_PATH)) return [];
    try {
        const data = fs.readFileSync(LOCAL_MEMORY_PATH, 'utf8');
        return JSON.parse(data);
    } catch { return []; }
}

/**
 * Helper to save local memory.
 */
async function saveLocalMemory(memory: MemoryItem) {
    // Try Redis first
    const saved = await db.set(`mem:${memory.user_id}:${memory.id}`, memory);
    if (saved) return;

    // Local fallback
    const memories = await getLocalMemories();
    memories.push(memory);
    const dir = path.dirname(LOCAL_MEMORY_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    try {
        fs.writeFileSync(LOCAL_MEMORY_PATH, JSON.stringify(memories, null, 2));
    } catch (e) {
        console.warn('[Memory Lib] Local persistence failed (Possible Vercel ephemeral storage):', e);
    }
}

/**
 * Adds a new memory for a specific agent and user.
 */
export async function addAgentMemory(agentId: string, userId: string, content: string) {
    const memoryObj = {
        id: Math.random().toString(36).substring(7),
        agent_id: agentId,
        user_id: userId,
        memory: content,
        timestamp: new Date().toISOString()
    };

    const mem0 = getMem0();
    if (!mem0) {
        console.log(`[Memory] Saving locally for ${agentId}...`);
        await saveLocalMemory(memoryObj);
        return memoryObj;
    }
    try {
        return await (mem0 as any).add(content, {
            user_id: userId,
            agent_id: agentId,
            metadata: { source: 'aurea-chat', timestamp: new Date().toISOString() }
        });
    } catch (error) {
        console.error(`[Memory Error] Failed to add memory for ${agentId}:`, error);
        await saveLocalMemory(memoryObj);
        return memoryObj;
    }
}

/**
 * Retrieves relevant memories based on a query.
 */
export async function searchAgentMemory(agentId: string, userId: string, query: string): Promise<string> {
    const mem0 = getMem0();
    if (!mem0) {
        // Try Redis first
        try {
            const keys = await db.list(`mem:${userId}:*`);
            if (keys.length > 0) {
                const memories: MemoryItem[] = [];
                for (const key of keys) {
                    const m = await db.get<MemoryItem>(key);
                    if (m && (m.agent_id === agentId || agentId === 'all')) memories.push(m);
                }
                if (memories.length > 0) {
                    return memories.reverse().slice(0, 5).map(r => `- ${r.memory}`).join('\n');
                }
            }
        } catch (e) {
            console.error('[Memory Lib] Redis search failed:', e);
        }

        // Local fallback
        const local = await getLocalMemories();
        const relevant = local
            .filter(m => (m.agent_id === agentId || agentId === 'all') && m.user_id === userId)
            .reverse()
            .slice(0, 5);
        return relevant.map(r => `- ${r.memory}`).join('\n');
    }
    try {
        const results = await (mem0 as any).search(query, {
            user_id: userId,
            agent_id: agentId,
            limit: 5
        }) as MemoryResult[];

        if (!results || results.length === 0) return '';
        return results.map(r => `- ${r.memory}`).join('\n');
    } catch (error) {
        console.error(`[Memory Error] Failed to search memory for ${agentId}:`, error);
        return '';
    }
}

/**
 * Dr. Estranho specialized: Search memory across ALL agents for a specific user.
 */
export async function auditAllAgentMemories(userId: string, query: string): Promise<string> {
    return await searchAgentMemory('all', userId, query);
}

/**
 * Bulk ingest knowledge files into Mem0.
 */
export async function ingestAgentKnowledge(agentId: string, userId: string, knowledge: string) {
    // Split into meaningful chunks: by double newlines (paragraphs) or large single lines
    const paragraphs = knowledge.split(/\n\s*\n/).filter(p => p.trim().length > 10);

    for (const para of paragraphs) {
        // Further split if a paragraph is humongous (rare in these txt files)
        if (para.length > 2000) {
            const sentences = para.match(/[^.!?]+[.!?]+/g) || [para];
            for (const sentence of sentences) {
                if (sentence.trim().length > 20) {
                    await addAgentMemory(agentId, userId, sentence.trim());
                }
            }
        } else {
            await addAgentMemory(agentId, userId, para.trim());
        }
    }
}
