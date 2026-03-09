import { NextResponse } from 'next/server';
import { listAgents } from '@/lib/agents';

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        const agents = await listAgents();
        return NextResponse.json(agents);
    } catch {
        return NextResponse.json({ error: 'Failed to list agents' }, { status: 500 });
    }
}
