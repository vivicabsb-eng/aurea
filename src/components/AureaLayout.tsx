'use client';

import React, { useState } from 'react';
// import { motion } from 'framer-motion'; // Removed unused motion
import { Sun, Moon, Zap, Baby, DollarSign, Briefcase, ShieldCheck, Layout, Bell, Settings } from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';

const agents = [
    {
        id: 'dashboard',
        name: 'Dashboard',
        description: 'Visão Geral do Sistema',
        Icon: Layout,
        color: 'from-amber-50 to-orange-100',
    },
    {
        id: 'aurea',
        name: 'Aurea',
        description: 'Astróloga & Secretária',
        Icon: Moon,
        color: 'from-blue-50 to-indigo-100',
    },
    {
        id: 'stark',
        name: 'Stark',
        description: 'Engenheiro de TI & Automação',
        Icon: Zap,
        color: 'from-cyan-50 to-blue-100',
    },
    {
        id: 'molly',
        name: 'Molly',
        description: 'Assistente Maternidade',
        Icon: Baby,
        color: 'from-pink-50 to-rose-100',
    },
    {
        id: 'uncle-duck',
        name: 'Uncle Duck',
        description: 'Inteligência Financeira',
        Icon: DollarSign,
        color: 'from-emerald-50 to-green-100',
    },
    {
        id: 'alfred',
        name: 'Alfred',
        description: 'Gestor de Projetos',
        Icon: Briefcase,
        color: 'from-purple-50 to-violet-100',
    },
    {
        id: 'dr-estranho',
        name: 'Dr. Estranho',
        description: 'Supervisor & Mestre Hermético',
        Icon: ShieldCheck,
        color: 'from-amber-100 to-orange-200',
    },
];

export default function AureaLayout({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const pathname = usePathname();

    const getSelectedAgent = () => {
        if (pathname === '/') return agents[0];
        if (pathname.startsWith('/conclave')) {
            // This is a bit simplified, but fine for layout state
            return agents.find(a => a.id !== 'dashboard') || agents[1];
        }
        const agentId = pathname.split('/').pop();
        return agents.find(a => a.id === agentId) || agents[0];
    };

    const selectedAgent = getSelectedAgent();
    const AgentIcon = selectedAgent.Icon;

    const handleAgentClick = (agent: typeof agents[0]) => {
        if (agent.id === 'dashboard') {
            router.push('/');
        } else {
            router.push(`/conclave?agent=${agent.id}`);
        }
    };


    return (
        <div className="min-h-screen bg-aurea-creme relative overflow-hidden flex flex-col">
            {/* Background Solar Mandala */}
            <div className="absolute top-[-200px] left-[-200px] w-[800px] h-[800px] opacity-20 pointer-events-none">
                <div className="w-full h-full border-[1.5px] border-aurea-sun rounded-full mandala-rotate opacity-30 flex items-center justify-center">
                    <div className="w-[80%] h-[80%] border-[1px] border-aurea-sun rounded-full opacity-50 flex items-center justify-center">
                        <div className="w-[60%] h-[60%] border-[2px] border-aurea-sun rounded-full opacity-70 solar-pulse" />
                    </div>
                </div>
            </div>

            <header className="z-10 px-8 py-6 flex items-center justify-between border-b border-aurea-peach/30 glass-card mx-4 mt-4 rounded-2xl pastel-shadow">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-aurea-sun rounded-full flex items-center justify-center shadow-lg shadow-yellow-200">
                        <Sun className="text-white w-6 h-6" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold text-gray-800 tracking-tight">Áurea System</h1>
                        <p className="text-[10px] text-aurea-sun font-bold uppercase tracking-widest">Vivi&apos;s Sanctum • 2026</p>
                    </div>
                </div>

                <nav className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide max-w-[50%] px-4">
                    {agents.map((agent) => (
                        <button
                            key={agent.id}
                            onClick={() => handleAgentClick(agent)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-full whitespace-nowrap transition-all duration-300 border ${selectedAgent.id === agent.id
                                ? `bg-gradient-to-r ${agent.color} shadow-md text-gray-800 border-white/50 ring-2 ring-white/30 scale-105`
                                : 'bg-white/50 text-gray-500 hover:bg-white border-transparent'
                                }`}
                        >
                            <agent.Icon className="w-5 h-5" />
                            <span className="text-sm font-semibold">{agent.name}</span>
                        </button>
                    ))}
                </nav>

                <div className="flex items-center gap-3">
                    <button className="p-2 bg-white/50 rounded-xl border border-white hover:bg-white transition-all shadow-sm">
                        <Bell className="w-5 h-5 text-gray-500" />
                    </button>
                    <button className="p-2 bg-white/50 rounded-xl border border-white hover:bg-white transition-all shadow-sm">
                        <Settings className="w-5 h-5 text-gray-500" />
                    </button>
                </div>
            </header>

            <main className="flex-1 flex flex-col p-4 md:p-6 z-10 max-w-7xl mx-auto w-full min-h-0">
                <div className="flex-1 glass-card rounded-[2rem] p-4 md:p-6 flex flex-col relative overflow-hidden pastel-shadow min-h-0">
                    <div className="mb-4 flex items-center justify-between shrink-0">
                        <div className="flex items-center gap-4">
                            <div className={`p-3 rounded-2xl bg-gradient-to-br ${selectedAgent.color} shadow-sm border border-white/30 text-gray-700`}>
                                <AgentIcon className="w-6 h-6 font-bold" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-gray-800 tracking-tight">{selectedAgent.name}</h2>
                                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{selectedAgent.description}</p>
                            </div>
                        </div>

                        <div className="hidden md:flex items-center gap-3 bg-white/40 px-3 py-1.5 rounded-xl text-[10px] font-bold text-gray-500 border border-white/40 uppercase tracking-widest">
                            <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 animate-pulse" />
                            Solaris Sync
                        </div>
                    </div>

                    <div className="flex-1 bg-white/20 rounded-2xl border border-white/30 p-2 md:p-4 overflow-hidden flex flex-col backdrop-blur-sm min-h-0">
                        <div className="h-full overflow-y-auto scrollbar-hide">
                            {children}
                        </div>
                    </div>
                </div>
            </main>

            {/* Subtle floating citation */}
            <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-0 opacity-20 pointer-events-none">
                <p className="text-[8px] font-bold uppercase tracking-[0.4em] text-gray-400">
                    Solaris ✦ Dr. Strange
                </p>
            </div>
        </div>
    );
}
