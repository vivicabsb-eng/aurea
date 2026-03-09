import { NextResponse } from 'next/server';
import { getAgentPath } from '@/lib/agents';
import fs from 'fs';
import path from 'path';

export async function GET(req: Request, { params }: { params: Promise<{ name: string }> }) {
    try {
        const { name } = await params;
        const agentDir = getAgentPath(name);

        const personaPath = path.join(agentDir, 'persona.txt');
        const knowledgePath = path.join(agentDir, 'knowledge.txt');

        const persona = fs.existsSync(personaPath) ? fs.readFileSync(personaPath, 'utf8') : '';
        const knowledge = fs.existsSync(knowledgePath) ? fs.readFileSync(knowledgePath, 'utf8') : '';

        return NextResponse.json({ persona, knowledge });
    } catch (error: unknown) {
        return NextResponse.json({ error: error instanceof Error ? error.message : String(error) }, { status: 500 });
    }
}

export async function POST(req: Request, { params }: { params: Promise<{ name: string }> }) {
    try {
        const { name } = await params;
        const { persona, knowledge } = await req.json();
        const agentDir = getAgentPath(name);

        if (persona !== undefined) {
            fs.writeFileSync(path.join(agentDir, 'persona.txt'), persona, 'utf8');
        }

        if (knowledge !== undefined) {
            fs.writeFileSync(path.join(agentDir, 'knowledge.txt'), knowledge, 'utf8');
        }

        return NextResponse.json({ success: true });
    } catch (error: unknown) {
        return NextResponse.json({ error: error instanceof Error ? error.message : String(error) }, { status: 500 });
    }
}
