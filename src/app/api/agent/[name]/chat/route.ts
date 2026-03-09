import { NextResponse } from 'next/server';
import { handleAgentChat } from '@/lib/chat-engine';
import fs from 'fs';
import path from 'path';

const DEBUG_FILE = path.join(process.cwd(), 'tmp', 'api_debug.log');
function debugLog(msg: string) {
    try {
        const dir = path.dirname(DEBUG_FILE);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        fs.appendFileSync(DEBUG_FILE, `[${new Date().toISOString()}] [Route:${msg.split(' ')[0]}] ${msg}\n`);
    } catch { }
}

export async function POST(req: Request, { params }: { params: Promise<{ name: string }> }) {
    const { name } = await params;
    debugLog(`POST /api/agent/${name}/chat received`);
    try {
        let messages: any[] = [];
        const contentType = req.headers.get('content-type') || '';

        if (contentType.includes('application/json')) {
            const body = await req.json();
            if (Array.isArray(body)) {
                messages = body;
            } else if (body.messages) {
                messages = body.messages;
            } else if (body.text || body.prompt || body.content) {
                messages = [{ role: 'user', content: body.text || body.prompt || body.content }];
            }
        } else {
            const text = await req.text();
            if (text) messages = [{ role: 'user', content: text }];
        }

        const sessionId = req.headers.get('x-session-id') || 'default-session';
        const isTelegramBot = req.headers.get('x-telegram-bot') === 'true';

        debugLog(`Session: ${sessionId}, Messages: ${messages.length}`);

        const result = await handleAgentChat({
            agentName: name,
            messages,
            sessionId,
            isTelegramBot,
        });

        if (result.response) {
            debugLog(`Returning stream response for ${result.agentId}`);
            const res = result.response;
            res.headers.set('x-agent-id', result.agentId);
            return res;
        } else {
            debugLog(`Returning text response for ${result.agentId}`);
            return new Response(result.text, {
                status: 200,
                headers: { 'x-agent-id': result.agentId },
            });
        }

    } catch (error) {
        const errMsg = error instanceof Error ? error.message : String(error);
        debugLog(`CRITICAL ERROR for ${name}: ${errMsg}`);
        console.error(`[Agent Chat API Error] ${name}:`, error);
        return new Response(JSON.stringify({
            error: 'Erro no processamento do agente.',
            details: errMsg
        }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}
