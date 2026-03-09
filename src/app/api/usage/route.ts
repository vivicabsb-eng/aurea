import { NextResponse } from 'next/server';
import { getUsage, getMonthlyUsage, getStarkAdvice } from '@/lib/usage';
import { getOpenRouterKeyUsage, getOpenRouterCredits } from '@/lib/openrouter';

export async function GET() {
    try {
        const records = getUsage();
        const monthly = getMonthlyUsage();
        const starkAdvice = getStarkAdvice();

        // Fetch real OpenRouter data
        const orKey = await getOpenRouterKeyUsage();
        const orCredits = await getOpenRouterCredits();

        // Summarize by agent (all time)
        const summary = records.reduce((acc: Record<string, number>, curr) => {
            if (!acc[curr.agentId]) acc[curr.agentId] = 0;
            acc[curr.agentId] += curr.tokens;
            return acc;
        }, {});

        // Summarize by model (all time)
        const modelSummary = records.reduce((acc: Record<string, number>, curr) => {
            if (!acc[curr.model]) acc[curr.model] = 0;
            acc[curr.model] += curr.tokens;
            return acc;
        }, {});

        return NextResponse.json({
            success: true,
            records: records.slice(-20),
            summary,
            modelSummary,
            totalTokens: records.reduce((sum, r) => sum + r.tokens, 0),
            monthly,
            starkAdvice,
            realBilling: {
                key: orKey,
                credits: orCredits
            }
        });
    } catch (error: unknown) {
        console.error('[Usage API Error]:', error);
        return NextResponse.json({
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error'
        }, { status: 500 });
    }
}
