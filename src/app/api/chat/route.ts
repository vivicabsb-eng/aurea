import { NextResponse } from 'next/server';
import { detectTargetAgent } from '@/lib/agents';
import { handleAgentChat } from '@/lib/chat-engine';
import { transcribeAudio } from '@/lib/stt';
import fs from 'fs';
import path from 'path';

const DEBUG_FILE = path.join(process.cwd(), 'tmp', 'api_debug.log');
function debugLog(msg: string) {
    try {
        const dir = path.dirname(DEBUG_FILE);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        fs.appendFileSync(DEBUG_FILE, `[${new Date().toISOString()}] [Router] ${msg}\n`);
    } catch { }
}

export async function POST(req: Request) {
    debugLog('POST /api/chat received');
    try {
        const rawText = await req.text();
        debugLog(`Raw body: ${rawText.substring(0, 100)}${rawText.length > 100 ? '...' : ''}`);

        let body;
        try {
            body = JSON.parse(rawText);
        } catch (jsonErr: any) {
            debugLog(`JSON Parse Error: ${jsonErr.message}`);
            return new Response(JSON.stringify({ error: 'JSON malformado', details: jsonErr.message }), { status: 400 });
        }

        const { messages } = body;
        const sessionId = req.headers.get('x-session-id') || 'conclave-session';
        const isTelegramBot = req.headers.get('x-telegram-bot') === 'true';

        debugLog(`Session: ${sessionId}, Messages: ${messages?.length}`);

        if (!messages || messages.length === 0) {
            return new Response('No messages provided', { status: 400 });
        }

        const lastMessage = messages[messages.length - 1].content || '';
        const experimental_attachments = messages[messages.length - 1].experimental_attachments || [];

        // Handle Audio STT if attachments exist
        let sttContext = '';
        if (experimental_attachments.length > 0) {
            debugLog(`Found ${experimental_attachments.length} attachments`);
            for (const att of experimental_attachments) {
                if (att.contentType?.includes('audio') || att.name?.endsWith('.ogg')) {
                    debugLog(`Processing audio attachment: ${att.name}`);
                    const transcription = await transcribeAudio(att.url);
                    if (transcription) {
                        debugLog(`Transcription success: ${transcription.substring(0, 30)}...`);
                        sttContext += `\n[ÁUDIO TRANSCRITO]: ${transcription}\n`;
                    } else {
                        debugLog(`Transcription failed for ${att.name}`);
                    }
                }
            }
        }

        const combinedMessage = sttContext ? `${sttContext}\n${lastMessage}` : lastMessage;
        const detectedAgent = detectTargetAgent(combinedMessage) || 'aurea';
        debugLog(`Detected agent: ${detectedAgent}`);

        // Update the last message content with transcription for the engine
        if (sttContext) {
            messages[messages.length - 1].content = combinedMessage;
        }

        const result = await handleAgentChat({
            agentName: detectedAgent,
            messages,
            sessionId,
            isTelegramBot,
        });

        if (result.response) {
            debugLog(`Returning stream response for ${result.agentId}`);
            return result.response;
        } else {
            debugLog(`Returning text response for ${result.agentId}`);
            return new Response(result.text, {
                status: 200,
                headers: { 'x-agent-id': result.agentId },
            });
        }

    } catch (error) {
        const errMsg = error instanceof Error ? error.message : String(error);
        debugLog(`CRITICAL ROUTER ERROR: ${errMsg}`);
        console.error('[Conclave Router Error]', error);
        return new Response(JSON.stringify({
            error: 'Conclave instável no momento.',
            details: errMsg
        }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}
