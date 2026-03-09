import fs from 'fs';
import path from 'path';
import { db } from '@/lib/database';

const USAGE_FILE = path.join(process.cwd(), 'data', 'usage.json');

export interface UsageRecord {
    agentId: string;
    model: string;
    tokens: number;
    promptTokens?: number;
    completionTokens?: number;
    timestamp: string;
    // Estimated cost in USD (rough estimates based on model pricing)
    estimatedCostUSD?: number;
}

// Rough cost per 1M tokens (input+output average) - 2026 pricing estimates
const MODEL_COSTS_PER_1M: Record<string, number> = {
    // Groq (very cheap)
    'llama-3.3-70b-versatile': 0.59,
    'llama-3.1-8b-instant': 0.05,
    'gemma2-9b-it': 0.20,
    // OpenRouter
    'deepseek/deepseek-r1': 2.19,
    'google/gemini-2.0-flash-001': 0.10,
    'anthropic/claude-3.7-sonnet': 3.00,
    // Google Direct
    'gemini-2.0-flash': 0.10,
    'gemini-1.5-pro': 3.50,
};

function estimateCost(model: string, tokens: number): number {
    const costPer1M = MODEL_COSTS_PER_1M[model] || 1.0; // default $1/1M if unknown
    return (tokens / 1_000_000) * costPer1M;
}

export async function logUsage(record: Omit<UsageRecord, 'timestamp' | 'estimatedCostUSD'>) {
    try {
        // Try Redis first
        const monthKey = `usage:${new Date().toISOString().substring(0, 7)}`;
        let redisLogs = await db.get<UsageRecord[]>(monthKey) || [];
        redisLogs.push({
            ...record,
            timestamp: new Date().toISOString(),
            estimatedCostUSD: estimateCost(record.model, record.tokens),
        });
        if (redisLogs.length > 5000) redisLogs = redisLogs.slice(-5000);
        const saved = await db.set(monthKey, redisLogs);
        if (saved) return;

        // Local fallback
        let logs: UsageRecord[] = [];
        if (fs.existsSync(USAGE_FILE)) {
            logs = JSON.parse(fs.readFileSync(USAGE_FILE, 'utf8'));
        }

        logs.push({
            ...record,
            timestamp: new Date().toISOString(),
            estimatedCostUSD: estimateCost(record.model, record.tokens),
        });

        // Keep last 5000 records (enough for months of data)
        if (logs.length > 5000) logs = logs.slice(-5000);

        try {
            fs.writeFileSync(USAGE_FILE, JSON.stringify(logs, null, 2), 'utf8');
        } catch (e) {
            console.warn('[Usage Lib] Local persistence failed (Possible Vercel ephemeral storage):', e);
        }
    } catch (error) {
        console.error('Failed to log usage:', error);
    }
}

export function getUsage() {
    try {
        if (!fs.existsSync(USAGE_FILE)) return [];
        return JSON.parse(fs.readFileSync(USAGE_FILE, 'utf8')) as UsageRecord[];
    } catch {
        return [];
    }
}

// Get usage for current month
export function getMonthlyUsage() {
    const records = getUsage();
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const monthRecords = records.filter(r => new Date(r.timestamp) >= monthStart);

    const totalTokens = monthRecords.reduce((sum, r) => sum + r.tokens, 0);
    const totalCost = monthRecords.reduce((sum, r) => sum + (r.estimatedCostUSD || 0), 0);

    // By agent
    const byAgent: Record<string, { tokens: number; cost: number; count: number }> = {};
    monthRecords.forEach(r => {
        if (!byAgent[r.agentId]) byAgent[r.agentId] = { tokens: 0, cost: 0, count: 0 };
        byAgent[r.agentId].tokens += r.tokens;
        byAgent[r.agentId].cost += r.estimatedCostUSD || 0;
        byAgent[r.agentId].count += 1;
    });

    // By model
    const byModel: Record<string, { tokens: number; cost: number; count: number }> = {};
    monthRecords.forEach(r => {
        if (!byModel[r.model]) byModel[r.model] = { tokens: 0, cost: 0, count: 0 };
        byModel[r.model].tokens += r.tokens;
        byModel[r.model].cost += r.estimatedCostUSD || 0;
        byModel[r.model].count += 1;
    });

    // Average tokens per response
    const avgTokensPerResponse = monthRecords.length > 0 ? Math.round(totalTokens / monthRecords.length) : 0;
    const avgCostPerResponse = monthRecords.length > 0 ? totalCost / monthRecords.length : 0;

    // Last 5 responses (most recent)
    const recentResponses = monthRecords.slice(-5).reverse().map(r => ({
        agent: r.agentId,
        model: r.model,
        tokens: r.tokens,
        cost: r.estimatedCostUSD || 0,
        time: r.timestamp,
    }));

    return {
        month: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`,
        totalTokens,
        totalCost: Math.round(totalCost * 10000) / 10000,
        totalResponses: monthRecords.length,
        avgTokensPerResponse,
        avgCostPerResponse: Math.round(avgCostPerResponse * 10000) / 10000,
        byAgent,
        byModel,
        recentResponses,
    };
}

// Stark's AI Usage Advisor
export function getStarkAdvice(): string {
    const monthly = getMonthlyUsage();

    if (monthly.totalResponses === 0) {
        return '📊 Stark Report: Nenhuma interação registrada este mês. Os portais estão em standby.';
    }

    const lines: string[] = [];
    lines.push(`⚡ RELATÓRIO STARK — ${monthly.month}`);
    lines.push(`━━━━━━━━━━━━━━━━━━━━━━━━`);
    lines.push(`🔢 Total: ${monthly.totalTokens.toLocaleString()} tokens | ~$${monthly.totalCost.toFixed(4)} USD`);
    lines.push(`📨 ${monthly.totalResponses} respostas | Média: ${monthly.avgTokensPerResponse} tokens/resposta (~$${monthly.avgCostPerResponse.toFixed(4)}/resposta)`);
    lines.push('');

    // Top consumers
    const agentEntries = Object.entries(monthly.byAgent).sort((a, b) => b[1].tokens - a[1].tokens);
    if (agentEntries.length > 0) {
        lines.push('🏆 RANKING DE CONSUMO:');
        agentEntries.forEach(([agent, data], i) => {
            const pct = ((data.tokens / monthly.totalTokens) * 100).toFixed(1);
            lines.push(`  ${i + 1}. ${agent}: ${data.tokens.toLocaleString()} tokens (${pct}%) — ${data.count} interações`);
        });
        lines.push('');
    }

    // Advice
    lines.push('💡 ANÁLISE STARK:');

    // Find most expensive agent
    const topAgent = agentEntries[0];
    if (topAgent && agentEntries.length > 1) {
        const topPct = (topAgent[1].tokens / monthly.totalTokens) * 100;
        if (topPct > 60) {
            lines.push(`  ⚠️ ${topAgent[0]} está consumindo ${topPct.toFixed(0)}% dos recursos. Considere ajustar max_tokens ou trocar para um modelo mais leve.`);
        }
    }

    // Find underutilized agents
    const allAgents = ['aurea', 'stark', 'molly', 'uncle-duck', 'alfred', 'dr-estranho'];
    const usedAgents = new Set(agentEntries.map(([a]) => a));
    const unusedAgents = allAgents.filter(a => !usedAgents.has(a));
    if (unusedAgents.length > 0) {
        lines.push(`  💤 Subutilizados: ${unusedAgents.join(', ')}. Eles estão em standby e poderiam estar te ajudando!`);
    }

    // Model efficiency
    const modelEntries = Object.entries(monthly.byModel).sort((a, b) => b[1].cost - a[1].cost);
    if (modelEntries.length > 1) {
        const cheapest = modelEntries[modelEntries.length - 1];
        const expensive = modelEntries[0];
        lines.push(`  💰 Modelo mais caro: ${expensive[0]} (~$${expensive[1].cost.toFixed(4)})`);
        lines.push(`  🟢 Modelo mais econômico: ${cheapest[0]} (~$${cheapest[1].cost.toFixed(4)})`);
    }

    if (monthly.avgTokensPerResponse > 800) {
        lines.push(`  📝 Média de ${monthly.avgTokensPerResponse} tokens/resposta está alta. Considere reduzir max_tokens nas configs para respostas mais concisas.`);
    }

    return lines.join('\n');
}
