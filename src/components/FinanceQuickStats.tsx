'use client';

import React, { useEffect, useState } from 'react';
// import { motion } from 'framer-motion'; // Removed unused motion
import { Wallet, TrendingDown, ArrowUpRight, TrendingUp, ReceiptText } from 'lucide-react';
import Link from 'next/link';

interface FinanceStats {
    balance?: number;
    monthlyExpenses?: number;
}

export default function FinanceQuickStats() {
    const [stats, setStats] = useState<FinanceStats | null>(null);

    useEffect(() => {
        fetch('/api/finance')
            .then(res => res.json())
            .then(data => setStats(data.stats));
    }, []);

    if (!stats) return null;

    return (
        <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                    <Wallet className="w-4 h-4 text-emerald-500" />
                    <h3 className="text-sm font-black text-gray-800 uppercase tracking-widest">Tesouro Solaris</h3>
                </div>
                <Link href="/finance" className="text-[9px] font-black text-emerald-600 hover:text-emerald-700 uppercase tracking-widest flex items-center gap-1">
                    Gestão <ArrowUpRight className="w-3 h-3" />
                </Link>
            </div>

            <div className="grid grid-cols-2 gap-3">
                <div className="p-4 rounded-3xl bg-emerald-50/50 border border-emerald-100 flex flex-col gap-1 shadow-sm">
                    <div className="flex items-center gap-2 mb-1">
                        <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-[9px] font-black text-emerald-700 uppercase tracking-widest">Patrimônio</span>
                    </div>
                    <p className="text-lg font-black text-gray-800 tracking-tighter">
                        R$ {stats.balance?.toLocaleString('pt-BR')}
                    </p>
                </div>

                <div className="p-4 rounded-3xl bg-rose-50/50 border border-rose-100 flex flex-col gap-1 shadow-sm">
                    <div className="flex items-center gap-2 mb-1">
                        <TrendingDown className="w-3.5 h-3.5 text-rose-600" />
                        <span className="text-[9px] font-black text-rose-700 uppercase tracking-widest">Gastos Mês</span>
                    </div>
                    <p className="text-lg font-black text-gray-800 tracking-tighter">
                        R$ {stats.monthlyExpenses?.toLocaleString('pt-BR')}
                    </p>
                </div>
            </div>

            <Link href="/finance#upload" className="flex items-center gap-4 p-4 bg-white/60 border border-white hover:bg-white rounded-3xl transition-all shadow-xl group border-dashed border-aurea-sun/30">
                <div className="p-3 bg-aurea-sun/10 rounded-2xl group-hover:scale-110 transition-transform shadow-inner">
                    <ReceiptText className="w-5 h-5 text-aurea-sun" />
                </div>
                <div>
                    <p className="text-[10px] font-black text-gray-800 uppercase tracking-tight">Registar Despesa</p>
                    <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest mt-0.5">Simular OCR c/ Foto</p>
                </div>
            </Link>
        </div>
    );
}
