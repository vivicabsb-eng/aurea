'use client';

import { useEffect, use } from 'react';
import { useRouter } from 'next/navigation';

export default function AgentChatPage({ params }: { params: Promise<{ name: string }> }) {
    const { name } = use(params);
    const router = useRouter();

    useEffect(() => {
        router.replace(`/conclave?agent=${name}`);
    }, [name, router]);

    return (
        <div className="h-full flex items-center justify-center bg-white/50 backdrop-blur-sm">
            <div className="flex flex-col items-center gap-4">
                <div className="w-12 h-12 border-4 border-aurea-sun border-t-transparent rounded-full animate-spin"></div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-aurea-sun">Sincronizando Frequência...</p>
            </div>
        </div>
    );
}
