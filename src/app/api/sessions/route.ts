import { NextResponse } from 'next/server';
import { listSessions, saveSession } from '@/lib/sessions';

export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const agentId = searchParams.get('agentId') || undefined;
    const sessions = await listSessions(agentId);
    return NextResponse.json(sessions);
}

export async function POST(req: Request) {
    try {
        const session = await req.json();
        if (!session.id) {
            session.id = `sess-${Math.random().toString(36).substring(2, 9)}`;
        }
        if (!session.title) session.title = 'Nova Conversa';
        if (!session.messages) session.messages = [];

        await saveSession(session);
        return NextResponse.json(session);
    } catch (error: unknown) {
        return NextResponse.json({ error: error instanceof Error ? error.message : String(error) }, { status: 500 });
    }
}
