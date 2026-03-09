import { NextResponse } from 'next/server';
import { detectTargetAgent } from '@/lib/agents';
import { handleAgentChat } from '@/lib/chat-engine';
import { transcribeAudio } from '@/lib/stt';

export async function POST(req: Request) {
    try {
        const body = await req.json();

        // Handle Telegram updates
        const message = body.message;
        if (!message) return new Response('OK', { status: 200 });

        const chat_id = message.chat.id;
        const message_id = message.message_id;
        let user_query = message.text || '';
        const attachments: any[] = [];

        // Handle Photo if present
        if (message.photo) {
            const photo = message.photo[message.photo.length - 1];
            const file_id = photo.file_id;

            // Get file URL from Telegram
            const token = process.env.TELEGRAM_TOKEN;
            const fileInfoRes = await fetch(`https://api.telegram.org/bot${token}/getFile?file_id=${file_id}`);
            const fileInfo = await fileInfoRes.json();

            if (fileInfo.ok) {
                const filePath = fileInfo.result.file_path;
                const fileUrl = `https://api.telegram.org/file/bot${token}/${filePath}`;

                // For Vercel, we'll pass the URL directly if the chat engine supports it, 
                // or download it if it needs to be base64.
                // The current api/chat logic expects a URL/DataURL.
                attachments.push({
                    name: "photo.jpg",
                    contentType: "image/jpeg",
                    url: fileUrl
                });
                user_query = user_query || message.caption || '[Foto Recebida]';
            }
        }

        // Handle Voice if present
        if (message.voice) {
            const file_id = message.voice.file_id;
            const token = process.env.TELEGRAM_TOKEN;
            const fileInfoRes = await fetch(`https://api.telegram.org/bot${token}/getFile?file_id=${file_id}`);
            const fileInfo = await fileInfoRes.json();

            if (fileInfo.ok) {
                const filePath = fileInfo.result.file_path;
                const fileUrl = `https://api.telegram.org/file/bot${token}/${filePath}`;

                const transcription = await transcribeAudio(fileUrl);
                if (transcription) {
                    user_query = `[ÁUDIO TRANSCRITTO]: ${transcription}\n${user_query}`;
                }
            }
        }

        if (!user_query && attachments.length === 0) {
            return new Response('OK', { status: 200 });
        }

        const detectedAgent = detectTargetAgent(user_query) || 'aurea';

        // Trigger chat engine
        const result = (await handleAgentChat({
            agentName: detectedAgent,
            messages: [
                {
                    role: 'user',
                    content: user_query,
                    experimental_attachments: attachments
                }
            ],
            sessionId: `telegram-${chat_id}`,
            isTelegramBot: true
        })) as any;

        // Send response back to Telegram
        const responseText = result.text || result.content || (typeof result === 'string' ? result : '');

        if (responseText) {
            const token = process.env.TELEGRAM_TOKEN;
            const telegramUrl = `https://api.telegram.org/bot${token}/sendMessage`;

            // Telegram has a 4096 char limit
            const chunks = responseText.match(/[\s\S]{1,4000}/g) || [responseText];

            for (const chunk of chunks) {
                await fetch(telegramUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        chat_id,
                        text: chunk,
                        reply_to_message_id: message_id,
                        parse_mode: 'Markdown'
                    })
                });
            }
        } else {
            console.warn('[Telegram Webhook] No text response from agent:', detectedAgent);
        }

        return new Response('OK', { status: 200 });

    } catch (error) {
        console.error('[Telegram Webhook Error]', error);
        return new Response('Internal Error', { status: 500 });
    }
}
