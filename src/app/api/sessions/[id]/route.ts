import { NextResponse } from 'next/server';
import { getSession, deleteSession, saveSession } from '@/lib/sessions';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const session = await getSession(id);
    if (!session) return NextResponse.json({ error: 'Sessão não encontrada' }, { status: 404 });
    return NextResponse.json(session);
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    await deleteSession(id);
    return NextResponse.json({ success: true });
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    try {
        const body = await req.json();
        const existing = await getSession(id);
        if (!existing) return NextResponse.json({ error: 'Não encontrada' }, { status: 404 });

        const updated = { ...existing, ...body, id }; // Ensure ID doesn't change
        await saveSession(updated);
        return NextResponse.json(updated);
    } catch (err: unknown) {
        return NextResponse.json({ error: err instanceof Error ? err.message : String(err) }, { status: 500 });
    }
}
