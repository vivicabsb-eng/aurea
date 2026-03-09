
export interface OpenRouterKeyInfo {
    label: string;
    limit: number | null;
    usage: number;
    limit_remaining: number | null;
    is_active: boolean;
}

export interface OpenRouterCredits {
    total_credits: number;
    total_usage: number;
}

export async function getOpenRouterKeyUsage(): Promise<OpenRouterKeyInfo | null> {
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) return null;

    try {
        const response = await fetch('https://openrouter.ai/api/v1/key', {
            headers: {
                'Authorization': `Bearer ${apiKey}`,
            },
        });

        if (!response.ok) throw new Error('Failed to fetch OpenRouter key info');
        const data = await response.json();
        return data.data as OpenRouterKeyInfo;
    } catch (error) {
        console.error('[OpenRouter] Error fetching key usage:', error);
        return null;
    }
}

export async function getOpenRouterCredits(): Promise<OpenRouterCredits | null> {
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) return null;

    try {
        const response = await fetch('https://openrouter.ai/api/v1/credits', {
            headers: {
                'Authorization': `Bearer ${apiKey}`,
            },
        });

        if (!response.ok) throw new Error('Failed to fetch OpenRouter credits');
        const data = await response.json();
        return data.data as OpenRouterCredits;
    } catch (error) {
        console.error('[OpenRouter] Error fetching credits:', error);
        return null;
    }
}
