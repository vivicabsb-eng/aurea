import { NextResponse } from 'next/server';
import { getAgentPath } from '@/lib/agents';
import fs from 'fs';
import path from 'path';

export async function POST(req: Request, { params }: { params: Promise<{ name: string }> }) {
    try {
        const { name } = await params;
        const newConfig = await req.json();
        const agentDir = getAgentPath(name);
        const configPath = path.join(agentDir, 'config.json');

        if (!fs.existsSync(configPath)) {
            return NextResponse.json({ error: 'Agent config not found' }, { status: 404 });
        }

        // Merge old and new? Or overwrite? 
        // Overwrite standard fields but keep dual-skill Dr Estranho structure
        const oldConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));
        const updatedConfig = { ...oldConfig, ...newConfig };

        fs.writeFileSync(configPath, JSON.stringify(updatedConfig, null, 2), 'utf8');

        return NextResponse.json({ success: true, config: updatedConfig });
    } catch (error: unknown) {
        console.error('[Config Update Error]:', error);
        return NextResponse.json({ error: error instanceof Error ? error.message : String(error) }, { status: 500 });
    }
}
