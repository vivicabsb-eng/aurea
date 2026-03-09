/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Zap, Cpu, Terminal, Activity, Database, Globe, Layers, BarChart3 } from 'lucide-react';

interface UsageSummary {
    totalTokens: number;
    summary: Record<string, number>;
    modelSummary: Record<string, number>;
    starkAdvice?: string;
    monthly?: {
        month: string;
        totalTokens: number;
        totalCost: number;
        totalResponses: number;
        avgTokensPerResponse: number;
        avgCostPerResponse: number;
        byAgent: Record<string, { tokens: number; cost: number; count: number }>;
        byModel: Record<string, { tokens: number; cost: number; count: number }>;
        recentResponses: any[];
    };
    realBilling?: {
        key: {
            usage: number;
            limit_remaining: number | null;
        } | null;
        credits: {
            total_credits: number;
            total_usage: number;
        } | null;
    };
}

export default function DevPage() {
    const [usage, setUsage] = useState<UsageSummary | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetch('/api/usage')
            .then(res => res.json())
            .then(data => {
                if (data.success) setUsage(data);
                setIsLoading(false);
            })
            .catch(() => setIsLoading(false));
    }, []);

    const systems = [
        { name: 'Aurea API', status: 'Online', uptime: '99.9%', icon: Globe },
        { name: 'Mem0 Engine', status: 'Active', uptime: '98.5%', icon: Database },
        { name: 'n8n Cloud', status: 'Idle', uptime: '100%', icon: Layers },
        { name: 'Stark.Core', status: 'Online', uptime: 'Main', icon: Cpu },
    ];

    if (isLoading) {
        return (
            <div className="h-full flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-10 h-10 border-2 border-aurea-sun border-t-transparent rounded-full animate-spin" />
                    <p className="text-[10px] font-black text-aurea-sun uppercase tracking-widest animate-pulse">Sincronizando Sistemas...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="h-full overflow-y-auto scrollbar-hide space-y-4 pb-12">
            <header className="flex flex-col gap-1 px-1">
                <h2 className="text-xl font-black text-gray-800 tracking-tight flex items-center gap-2">
                    <Zap className="w-5 h-5 text-aurea-sun" />
                    Sistemas Solaris
                </h2>
                <p className="text-[10px] font-medium text-gray-400 uppercase tracking-wider">Monitoramento de Projetos • Stark Industries</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {systems.map((s, i) => (
                    <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                        key={s.name}
                        className="glass-card p-4 rounded-[1.5rem] border border-white/80 shadow-xl shadow-blue-500/5 flex flex-col gap-2 bg-white/60"
                    >
                        <div className="flex items-center justify-between">
                            <div className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
                                <s.icon className="w-4 h-4" />
                            </div>
                            <span className={`w-1.5 h-1.5 rounded-full ${s.status === 'Online' || s.status === 'Active' ? 'bg-emerald-500' : 'bg-amber-500'} animate-pulse`} />
                        </div>
                        <div>
                            <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">{s.name}</p>
                            <p className="text-xs font-bold text-gray-800 uppercase tracking-tighter">{s.status}</p>
                            <p className="text-[10px] text-gray-400 font-medium">{s.uptime}</p>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* AI Usage Analytics */}
            <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="glass-card p-6 rounded-[2rem] border border-white bg-white/60 shadow-xl shadow-amber-500/5"
            >
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <BarChart3 className="text-aurea-sun w-5 h-5" />
                        <h3 className="text-sm font-black text-gray-800 uppercase tracking-widest">Análise de Consumo AI</h3>
                    </div>
                    <div className="px-3 py-1 rounded-full bg-aurea-sun/10 text-[10px] font-bold text-aurea-sun border border-aurea-sun/20 uppercase tracking-tighter">
                        Propulsão: {usage?.realBilling?.credits ? `$${(usage.realBilling.credits.total_credits - usage.realBilling.credits.total_usage).toFixed(2)} saldo` : 'Sem telemetria real'}
                    </div>
                </div>

                {/* OpenRouter Real Stats */}
                {usage?.realBilling?.credits && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
                        <div className="p-4 rounded-2xl bg-indigo-900/5 border border-indigo-100/50 flex items-center justify-between">
                            <div>
                                <p className="text-[9px] text-indigo-400 font-bold uppercase tracking-widest">Saldo Total OpenRouter</p>
                                <p className="text-xl font-black text-indigo-700">${(usage.realBilling.credits.total_credits - usage.realBilling.credits.total_usage).toFixed(2)}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">Uso Total (All-time)</p>
                                <p className="text-sm font-bold text-gray-700">${usage.realBilling.credits.total_usage.toFixed(2)}</p>
                            </div>
                        </div>
                        <div className="p-4 rounded-2xl bg-amber-900/5 border border-amber-100/50 flex items-center justify-between">
                            <div>
                                <p className="text-[9px] text-amber-500 font-bold uppercase tracking-widest">Consumo desta Chave</p>
                                <p className="text-xl font-black text-amber-700">${usage.realBilling.key?.usage.toFixed(4) || '0.00'}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">Restante da Chave</p>
                                <p className="text-sm font-bold text-gray-700">{usage.realBilling.key?.limit_remaining ? `$${usage.realBilling.key.limit_remaining.toFixed(2)}` : 'Ilimitado'}</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Monthly stats */}
                {usage?.monthly && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                        <div className="p-3 rounded-xl bg-white border border-gray-100 shadow-sm text-center">
                            <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">Respostas</p>
                            <p className="text-lg font-black text-gray-800">{usage.monthly.totalResponses}</p>
                        </div>
                        <div className="p-3 rounded-xl bg-white border border-gray-100 shadow-sm text-center">
                            <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">Média/Resposta</p>
                            <p className="text-lg font-black text-gray-800">{usage.monthly.avgTokensPerResponse}</p>
                            <p className="text-[9px] text-gray-400">tokens</p>
                        </div>
                        <div className="p-3 rounded-xl bg-white border border-gray-100 shadow-sm text-center">
                            <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">Custo/Resposta</p>
                            <p className="text-lg font-black text-aurea-sun">${usage.monthly.avgCostPerResponse.toFixed(4)}</p>
                        </div>
                        <div className="p-3 rounded-xl bg-white border border-gray-100 shadow-sm text-center">
                            <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">Custo Mensal</p>
                            <p className="text-lg font-black text-emerald-600">${usage.monthly.totalCost.toFixed(4)}</p>
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Breakdown by Agent */}
                    <div>
                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-4">Carga por Especialista</p>
                        <div className="space-y-4">
                            {usage && Object.entries(usage.summary).map(([agent, tokens]) => {
                                const percentage = (tokens / usage.totalTokens) * 100;
                                return (
                                    <div key={agent} className="space-y-1.5">
                                        <div className="flex justify-between items-end">
                                            <span className="text-[11px] font-bold text-gray-700 capitalize">{agent}</span>
                                            <span className="text-[10px] text-gray-400 font-medium">{tokens.toLocaleString()} tokens</span>
                                        </div>
                                        <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                            <motion.div
                                                initial={{ width: 0 }}
                                                animate={{ width: `${percentage}%` }}
                                                className="h-full bg-aurea-sun rounded-full"
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                            {!usage || Object.keys(usage.summary).length === 0 && <p className="text-[11px] text-gray-400 italic">Nenhum dado registrado ainda.</p>}
                        </div>
                    </div>

                    {/* Breakdown by Model */}
                    <div className="flex flex-col">
                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-4">Eficiência de Portais (Modelos)</p>
                        <div className="flex-1 space-y-2">
                            {usage && Object.entries(usage.modelSummary).map(([model, tokens]) => (
                                <div key={model} className="flex items-center justify-between p-3 rounded-2xl bg-white border border-gray-100 shadow-sm">
                                    <div className="flex items-center gap-2">
                                        <Activity className="w-3.5 h-3.5 text-blue-400" />
                                        <span className="text-[10px] font-medium text-gray-600 truncate max-w-[120px]" title={model}>{model}</span>
                                    </div>
                                    <span className="text-[10px] font-black text-gray-800">{tokens.toLocaleString()}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* Stark Advisor - AI Insights Card */}
            <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="glass-card p-8 rounded-[2rem] border border-white bg-white/60 shadow-xl shadow-blue-500/5 mb-4"
            >
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 rounded-xl bg-blue-50 text-blue-500">
                        <Cpu className="w-5 h-5" />
                    </div>
                    <h3 className="text-sm font-black text-gray-800 uppercase tracking-widest">Conselho do Stark</h3>
                </div>

                <div className="bg-gray-900 text-gray-100 p-6 md:p-8 rounded-[1.5rem] shadow-2xl border border-gray-800 font-mono relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                        <Terminal className="w-12 h-12" />
                    </div>
                    <p className="text-xs md:text-sm leading-relaxed whitespace-pre-wrap relative z-10">
                        {usage?.starkAdvice || '> Analisando matriz de consumo... \n> Aguardando telemetria dos portais.'}
                    </p>
                </div>
            </motion.div>

            {/* Recent Response History */}
            <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 }}
                className="glass-card p-6 rounded-[2.5rem] border border-white bg-white/60 mb-4 overflow-hidden"
            >
                <h3 className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-4 px-2">Histórico de Respostas (Últimos Portais)</h3>
                <div className="overflow-x-auto scrollbar-hide">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="text-[9px] text-gray-400 uppercase tracking-tighter border-b border-gray-100">
                                <th className="pb-3 px-2">Agente</th>
                                <th className="pb-3 px-2">Modelo</th>
                                <th className="pb-3 px-2 text-right">Tokens</th>
                                <th className="pb-3 px-2 text-right">Custo</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {usage?.monthly?.recentResponses.map((r, i) => (
                                <tr key={i} className="text-[10px] items-center">
                                    <td className="py-3 px-2 font-black text-gray-700 capitalize">{r.agent}</td>
                                    <td className="py-3 px-2 text-gray-400 truncate max-w-[100px]">{r.model}</td>
                                    <td className="py-3 px-2 text-right font-bold">{r.tokens}</td>
                                    <td className="py-3 px-2 text-right text-aurea-sun font-black">${r.cost.toFixed(4)}</td>
                                </tr>
                            ))}
                            {(!usage?.monthly?.recentResponses || usage.monthly.recentResponses.length === 0) && (
                                <tr>
                                    <td colSpan={4} className="py-8 text-center text-gray-400 italic">O sistema ainda não registrou telemetria este mês.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* ... activity logs and github repo ... */}
            </div>
        </div>
    );
}

