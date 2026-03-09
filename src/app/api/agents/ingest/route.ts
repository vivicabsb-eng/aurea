import { NextResponse } from 'next/server';
import { listAgents, getAgentInfo, getAgentPath } from '@/lib/agents';
import { ingestAgentKnowledge } from '@/lib/memory'; // Removed unused addAgentMemory
import fs from 'fs';
import path from 'path';

const SEGUNDO_CEREBRO_PATH = 'C:\\SegundoCerebro';

export async function POST() {
    try {
        const agents = await listAgents();
        const userId = 'vivi-owner';
        const results: Record<string, unknown>[] = [];

        for (const agentSummary of agents) {
            const agentId = agentSummary.id;
            console.log(`[Ingest] Processing agent: ${agentId}...`);

            // 1. Ingest flat knowledge files
            const agent = await getAgentInfo(agentId);
            if (agent.knowledge) {
                await ingestAgentKnowledge(agentId, userId, agent.knowledge);
            }

            // 2. Ingest specialized knowledge for Dr. Estranho
            if (agentId === 'dr-estranho') {
                const agentDir = getAgentPath(agentId);
                const hermeticPath = path.join(agentDir, 'knowledge_hermetic.txt');
                if (fs.existsSync(hermeticPath)) {
                    const hermeticContent = fs.readFileSync(hermeticPath, 'utf8');
                    await ingestAgentKnowledge(agentId, userId, `[Hermetismo]: ${hermeticContent}`);
                }
                const supervisorPath = path.join(agentDir, 'knowledge_supervisor.txt');
                if (fs.existsSync(supervisorPath)) {
                    const supervisorContent = fs.readFileSync(supervisorPath, 'utf8');
                    await ingestAgentKnowledge(agentId, userId, `[Supervisor]: ${supervisorContent}`);
                }
            }

            // 3. Ingest documents in docs/ folder
            const docsDir = path.join(getAgentPath(agentId), 'docs');
            if (fs.existsSync(docsDir)) {
                const files = fs.readdirSync(docsDir);
                for (const file of files) {
                    const filePath = path.join(docsDir, file);
                    if (fs.statSync(filePath).isFile()) {
                        const content = fs.readFileSync(filePath, 'utf8');
                        await ingestAgentKnowledge(agentId, userId, `[Documento: ${file}]: ${content}`);
                    }
                }
            }

            results.push({ agent: agentId, status: 'success' });
        }

        // 4. Ingest SegundoCerebro (Global Knowledge)
        console.log(`[Ingest] Processing SegundoCerebro at ${SEGUNDO_CEREBRO_PATH}...`);
        if (fs.existsSync(SEGUNDO_CEREBRO_PATH)) {
            const foldersToIngest = ['Estudos', 'Arquivo']; // Specific subfolders or all
            for (const folder of foldersToIngest) {
                const targetDir = path.join(SEGUNDO_CEREBRO_PATH, folder);
                if (fs.existsSync(targetDir)) {
                    // Recursive helper would be better but let's do a shallow one for critical files first
                    const files = fs.readdirSync(targetDir);
                    for (const file of files) {
                        const filePath = path.join(targetDir, file);
                        if (fs.statSync(filePath).isFile() && (file.endsWith('.txt') || file.endsWith('.md'))) {
                            const content = fs.readFileSync(filePath, 'utf8');
                            await ingestAgentKnowledge('aurea', userId, `[SegundoCerebro: ${folder}/${file}]: ${content}`);
                        }
                    }
                }
            }
            results.push({ type: 'global', path: SEGUNDO_CEREBRO_PATH, status: 'success' });
        }

        return NextResponse.json({ success: true, results });
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        console.error('[Ingest Error]:', error);
        return NextResponse.json({ success: false, error: message }, { status: 500 });
    }
}
