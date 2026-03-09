/* eslint-disable @typescript-eslint/no-explicit-any */
import fs from 'fs';
import path from 'path';
import { db } from '@/lib/database';

export interface ChatSession {
    id: string;
    agentId: string;
    title: string;
    messages: any[];
    lastUpdate: string;
}

const SESSIONS_DIR = path.join(process.cwd(), 'data', 'sessions');

function ensureDir() {
    if (!fs.existsSync(SESSIONS_DIR)) {
        fs.mkdirSync(SESSIONS_DIR, { recursive: true });
    }
}

export async function listSessions(agentId?: string): Promise<ChatSession[]> {
    const redis = !!process.env.UPSTASH_REDIS_REST_URL;

    if (redis) {
        try {
            const keys = await db.list('session:*');
            const sessions: ChatSession[] = [];
            for (const key of keys) {
                const s = await db.get<ChatSession>(key);
                if (s) sessions.push(s);
            }
            if (agentId) {
                return sessions.filter(s => s.agentId === agentId).sort((a, b) => b.lastUpdate.localeCompare(a.lastUpdate));
            }
            return sessions.sort((a, b) => b.lastUpdate.localeCompare(a.lastUpdate));
        } catch (e) {
            console.error('[Session Lib] Redis list failed:', e);
        }
    }

    // Local fallback
    ensureDir();
    try {
        const files = fs.readdirSync(SESSIONS_DIR).filter(f => f.endsWith('.json'));
        const sessions = files.map(f => {
            try {
                return JSON.parse(fs.readFileSync(path.join(SESSIONS_DIR, f), 'utf8'));
            } catch {
                return null;
            }
        }).filter(s => s !== null) as ChatSession[];

        if (agentId) {
            return sessions.filter(s => s.agentId === agentId).sort((a, b) => b.lastUpdate.localeCompare(a.lastUpdate));
        }
        return sessions.sort((a, b) => b.lastUpdate.localeCompare(a.lastUpdate));
    } catch {
        return [];
    }
}

export async function getSession(id: string): Promise<ChatSession | null> {
    // Redis check
    const sess = await db.get<ChatSession>(`session:${id}`);
    if (sess) return sess;

    const filePath = path.join(SESSIONS_DIR, `${id}.json`);
    if (!fs.existsSync(filePath)) return null;
    try {
        return JSON.parse(fs.readFileSync(filePath, 'utf8'));
    } catch {
        return null;
    }
}

export async function saveSession(session: ChatSession) {
    session.lastUpdate = new Date().toISOString();

    // Auto-title if "Nova Conversa" and has messages
    if ((session.title === 'Nova Conversa' || !session.title) && session.messages.length > 0) {
        const firstUserMsg = session.messages.find(m => m.role === 'user');
        if (firstUserMsg) {
            session.title = firstUserMsg.content.substring(0, 30) + (firstUserMsg.content.length > 30 ? '...' : '');
        }
    }

    // Try Redis first
    const saved = await db.set(`session:${session.id}`, session);
    if (saved) return;

    // Local fallback
    ensureDir();
    const filePath = path.join(SESSIONS_DIR, `${session.id}.json`);
    try {
        fs.writeFileSync(filePath, JSON.stringify(session, null, 2), 'utf8');
    } catch (e) {
        console.warn('[Session Lib] Persistence failed (Possible Vercel ephemeral storage):', e);
    }
}

export async function deleteSession(id: string) {
    await db.del(`session:${id}`);
    const filePath = path.join(SESSIONS_DIR, `${id}.json`);
    if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
    }
}
