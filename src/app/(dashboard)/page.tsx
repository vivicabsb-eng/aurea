'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
    Sun, ArrowRight, PenTool, DollarSign, Zap, Moon, Briefcase, Baby
} from 'lucide-react';
import Link from 'next/link';

import Sincronia from '@/components/Sincronia';
import ViviSanctum from '@/components/ViviSanctum';
import AuraHeartbeat from '@/components/AuraHeartbeat';
import FinanceQuickStats from '@/components/FinanceQuickStats';

export default function DashboardHome() {
    return (
        <div className="flex flex-col gap-6 h-full overflow-y-auto scrollbar-none pb-12">
            <header className="flex items-end justify-between px-2">
                <div className="flex flex-col gap-1">
                    <h2 className="text-2xl font-black text-gray-800 tracking-tight flex items-center gap-3">
                        <Sun className="w-7 h-7 text-aurea-sun animate-spin-slow" />
                        Aurea Solaris
                    </h2>
                    <p className="text-[10px] font-black text-aurea-sun/60 uppercase tracking-[0.3em] italic">O Centro do teu Sistema</p>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-12 auto-rows-min gap-6 p-1">
                {/* Left Column: Profile & Vitals */}
                <div className="md:col-span-4 flex flex-col gap-6">
                    <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="glass-card p-6 bg-white/70 backdrop-blur-xl border-white rounded-[2rem] shadow-2xl shadow-yellow-500/5"
                    >
                        <ViviSanctum />
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="p-1"
                    >
                        <AuraHeartbeat />
                    </motion.div>
                </div>

                {/* Center Column: Sync & Board */}
                <div className="md:col-span-8 flex flex-col gap-6">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.1 }}
                        className="glass-card p-6 bg-white/70 backdrop-blur-xl border-white rounded-[2.5rem] shadow-2xl shadow-yellow-500/5 min-h-[300px]"
                    >
                        <Sincronia />
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.3 }}
                        className="glass-card p-8 bg-white/90 border-white rounded-[2.5rem] shadow-2xl shadow-yellow-500/10 min-h-[250px] relative overflow-hidden group"
                    >
                        {/* Interactive Board Widget */}
                        <div className="flex items-center justify-between mb-6 z-10 relative">
                            <div className="flex items-center gap-4">
                                <div className="p-3.5 rounded-2xl bg-gray-800 text-white shadow-xl group-hover:scale-110 group-hover:bg-black transition-all">
                                    <PenTool className="w-5 h-5" />
                                </div>
                                <div className="text-left">
                                    <h2 className="text-xl font-black text-gray-800 tracking-tight">Board Criativo</h2>
                                    <p className="text-[10px] font-bold text-aurea-sun uppercase tracking-[0.2em]">O Grande Arquiteto</p>
                                </div>
                            </div>
                            <Link href="/board" className="px-6 py-2.5 bg-aurea-creme text-gray-800 border border-aurea-peach/30 rounded-xl text-[10px] font-black hover:bg-white transition-all uppercase tracking-widest shadow-sm">
                                Expandir Painel
                            </Link>
                        </div>
                        <Link href="/board" className="block w-full h-full min-h-[140px] bg-slate-50/50 rounded-[2.5rem] border border-dashed border-aurea-peach/40 relative overflow-hidden group/board shadow-inner hover:bg-indigo-50/10 transition-colors">
                            <div className="absolute inset-0 opacity-[0.1]" style={{ backgroundImage: 'radial-gradient(circle, #f59e0b 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
                            <div className="z-10 absolute inset-0 flex items-center justify-center opacity-60 group-hover/board:opacity-100 transition-opacity">
                                <p className="text-[11px] text-aurea-sun font-black uppercase tracking-[0.3em] italic">Nova Frequência Criativa @ {new Date().toLocaleDateString('pt-BR')}</p>
                            </div>
                        </Link>
                    </motion.div>
                </div>

                {/* Bottom Row: Finance & Conclave */}
                <div className="md:col-span-12 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.4 }}
                        className="glass-card p-6 bg-white/60 border-white rounded-[2.5rem] shadow-xl shadow-emerald-500/5"
                    >
                        <FinanceQuickStats />
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.5 }}
                        className="glass-card p-6 bg-white/60 border-white rounded-[2.5rem] shadow-xl shadow-indigo-500/5 flex flex-col justify-between"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-sm font-black text-gray-800 uppercase tracking-widest">Conclave Solaris</h3>
                            <Link href="/conclave" className="text-[9px] font-black text-indigo-600 hover:text-indigo-800 uppercase tracking-widest flex items-center gap-1">
                                Sincronizar Chat <ArrowRight className="w-3 h-3" />
                            </Link>
                        </div>
                        <div className="flex flex-wrap gap-4">
                            {[
                                { name: 'Aurea', icon: Sun, color: 'text-aurea-sun' },
                                { name: 'Stark', icon: Zap, color: 'text-amber-500' },
                                { name: 'Molly', icon: Baby, color: 'text-pink-500' },
                                { name: 'Uncle Duck', icon: DollarSign, color: 'text-emerald-500' },
                                { name: 'Alfred', icon: Briefcase, color: 'text-purple-500' },
                                { name: 'Dr. Estranho', icon: Moon, color: 'text-indigo-400' }
                            ].map((agent) => (
                                <Link key={agent.name} href="/conclave" className="group flex flex-col items-center gap-2">
                                    <div className="w-12 h-12 rounded-2xl bg-white border border-gray-100 shadow-sm flex items-center justify-center group-hover:scale-110 group-hover:border-indigo-200 transition-all">
                                        <agent.icon className={`w-5 h-5 ${agent.color}`} />
                                    </div>
                                    <span className="text-[9px] font-bold text-gray-500 group-hover:text-indigo-600 transition-colors">{agent.name}</span>
                                </Link>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </div>
        </div>
    );
}

