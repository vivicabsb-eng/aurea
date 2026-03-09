/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    DollarSign, TrendingUp, Wallet, PieChart,
    ArrowUpRight, ArrowDownRight, Camera, Plus,
    X, CheckCircle2, Loader2, Receipt
} from 'lucide-react';

export default function FinancePage() {
    const [data, setData] = React.useState<Record<string, any> | null>(null);
    const [loading, setLoading] = React.useState(true);
    const [isAdding, setIsAdding] = React.useState(false);
    const [ocrLoading, setOcrLoading] = React.useState(false);

    const [form, setForm] = React.useState({
        description: '',
        value: '',
        category: 'Outros',
        date: new Date().toISOString().split('T')[0]
    });

    const refreshData = async () => {
        const res = await fetch('/api/finance');
        const json = await res.json();
        setData(json);
        setLoading(false);
    };

    React.useEffect(() => {
        refreshData();
    }, []);

    const handleAdd = async (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!form.value || !form.description) return;

        const val = -Math.abs(Number(form.value)); // Assume expense
        await fetch('/api/finance', {
            method: 'POST',
            body: JSON.stringify({ ...form, value: val })
        });

        setIsAdding(false);
        setForm({ description: '', value: '', category: 'Outros', date: new Date().toISOString().split('T')[0] });
        refreshData();
    };

    const simulateOCR = () => {
        setOcrLoading(true);
        setTimeout(() => {
            setForm({
                description: 'Supermercado Angeloni',
                value: '452.30',
                category: 'Alimentação',
                date: new Date().toISOString().split('T')[0]
            });
            setOcrLoading(false);
        }, 2500);
    };

    if (loading) return (
        <div className="h-full flex items-center justify-center">
            <div className="flex flex-col items-center gap-4">
                <div className="w-10 h-10 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest animate-pulse">Auditando Tesouro...</p>
            </div>
        </div>
    );

    if (!data) return null;

    const stats = [
        { label: 'Liquidez Total', value: `R$ ${data.stats.liquidity.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, trend: '+0.5%', icon: DollarSign, color: 'text-emerald-500' },
        { label: 'Investimentos', value: `R$ ${data.stats.investments.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, trend: '+4.2%', icon: TrendingUp, color: 'text-blue-500' },
        { label: 'Despesas Mensais', value: `R$ ${data.stats.monthlyExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, trend: '+2.1%', icon: Wallet, color: 'text-rose-500' },
        { label: 'Patrimônio Líquido', value: `R$ ${data.stats.netWorth.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, trend: '+8.9%', icon: PieChart, color: 'text-amber-500' },
    ];

    return (
        <div className="h-full overflow-y-auto scrollbar-none space-y-4 pb-12 pr-1">
            <header className="flex flex-row items-center justify-between gap-1">
                <div className="flex flex-col">
                    <h2 className="text-lg font-black text-gray-800 tracking-tight flex items-center gap-2">
                        <Wallet className="w-4 h-4 text-emerald-600" />
                        Tesouro Solaris
                    </h2>
                    <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Gestão de Patrimônio • 2024</p>
                </div>
                <button
                    onClick={() => setIsAdding(!isAdding)}
                    className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-500/20"
                >
                    {isAdding ? <X className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                    {isAdding ? 'Fechar' : 'Novo Gasto'}
                </button>
            </header>

            <AnimatePresence>
                {isAdding && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                    >
                        <div className="p-6 bg-white border border-emerald-50 rounded-[2rem] shadow-xl shadow-emerald-500/5 mb-4 grid grid-cols-1 md:grid-cols-2 gap-6 relative">
                            <div className="flex flex-col gap-4">
                                <h3 className="text-xs font-black text-gray-800 uppercase tracking-widest">Registrar Movimentação</h3>

                                <div className="space-y-3">
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-[9px] font-black text-gray-400 uppercase ml-1">Descrição</label>
                                        <input
                                            value={form.description}
                                            onChange={e => setForm({ ...form, description: e.target.value })}
                                            placeholder="Ex: Almoço no Centro"
                                            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-[11px] font-bold focus:outline-emerald-500"
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-[9px] font-black text-gray-400 uppercase ml-1">Valor (R$)</label>
                                            <input
                                                value={form.value}
                                                onChange={e => setForm({ ...form, value: e.target.value })}
                                                type="number"
                                                placeholder="0.00"
                                                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-[11px] font-bold focus:outline-emerald-500 text-rose-500"
                                            />
                                        </div>
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-[9px] font-black text-gray-400 uppercase ml-1">Categoria</label>
                                            <select
                                                value={form.category}
                                                onChange={e => setForm({ ...form, category: e.target.value })}
                                                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-[11px] font-bold focus:outline-emerald-500"
                                            >
                                                <option>Alimentação</option>
                                                <option>Moradia</option>
                                                <option>Transporte</option>
                                                <option>Lazer</option>
                                                <option>Outros</option>
                                            </select>
                                        </div>
                                    </div>
                                    <button
                                        onClick={handleAdd}
                                        className="w-full py-3 bg-gray-800 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-black transition-all flex items-center justify-center gap-2"
                                    >
                                        <CheckCircle2 className="w-3.5 h-3.5" />
                                        Confirmar Lançamento
                                    </button>
                                </div>
                            </div>

                            <div className="flex flex-col items-center justify-center border-l border-dashed border-gray-100 pl-6">
                                <div className="text-center mb-6">
                                    <h4 className="text-[10px] font-black text-gray-700 uppercase tracking-widest">Registro por Foto (OCR)</h4>
                                    <p className="text-[8px] text-gray-400 font-bold mt-1">O n8n processará sua nota fiscal automaticamente</p>
                                </div>
                                <motion.button
                                    whileTap={{ scale: 0.95 }}
                                    onClick={simulateOCR}
                                    disabled={ocrLoading}
                                    className="w-32 h-32 rounded-3xl border-2 border-dashed border-emerald-500/30 flex flex-col items-center justify-center gap-2 hover:bg-emerald-50/50 hover:border-emerald-500 transition-all group"
                                >
                                    {ocrLoading ? (
                                        <>
                                            <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
                                            <span className="text-[7px] font-black text-emerald-600 uppercase">Processando...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Camera className="w-8 h-8 text-emerald-400 group-hover:text-emerald-600 transition-colors" />
                                            <span className="text-[7px] font-black text-emerald-400 uppercase">Enviar Foto</span>
                                        </>
                                    )}
                                </motion.button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {stats.map((s, i) => (
                    <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                        key={s.label}
                        className="p-4 rounded-[1.5rem] bg-white border border-gray-50 shadow-lg shadow-emerald-500/5 flex flex-col gap-2 hover:-translate-y-1 transition-all"
                    >
                        <div className="flex items-center justify-between">
                            <div className={`p-1.5 rounded-lg bg-gray-50 ${s.color}`}>
                                <s.icon className="w-4 h-4" />
                            </div>
                            <span className={`text-[9px] font-black ${s.trend.startsWith('+') ? 'text-emerald-500' : 'text-rose-500'}`}>
                                {s.trend}
                            </span>
                        </div>
                        <div>
                            <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">{s.label}</p>
                            <p className="text-base font-black text-gray-800">{s.value}</p>
                        </div>
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Ledger / Transactions */}
                <div className="lg:col-span-8 flex flex-col gap-4">
                    <div className="p-6 rounded-[2rem] bg-white border border-gray-100 shadow-sm">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-[10px] font-black text-gray-800 uppercase tracking-[0.2em] flex items-center gap-2">
                                <Receipt className="w-3.5 h-3.5 text-gray-400" />
                                Registro de Fluxo (Ledger)
                            </h3>
                            <button className="text-[8px] font-black text-emerald-600 uppercase tracking-widest hover:underline italic">Sincronizado via n8n</button>
                        </div>
                        <div className="space-y-1">
                            {data.transactions.length > 0 ? data.transactions.map((t: any) => (
                                <motion.div
                                    key={t.id}
                                    layout
                                    className="flex items-center justify-between p-3.5 rounded-2xl hover:bg-gray-50/50 transition-all border border-transparent hover:border-gray-100 group"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center border border-gray-50 shadow-sm
                                            ${t.value < 0 ? 'bg-rose-50 text-rose-500' : 'bg-emerald-50 text-emerald-500'}`}>
                                            {t.value < 0 ? <ArrowDownRight className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-[11px] font-black text-gray-800 leading-tight">{t.description}</span>
                                            <div className="flex items-center gap-2 mt-1">
                                                <span className="text-[8px] font-black text-gray-400 uppercase tracking-widest bg-gray-50 px-1.5 py-0.5 rounded leading-none">
                                                    {t.category}
                                                </span>
                                                <span className="text-[8px] text-gray-400 font-bold">{new Date(t.date).toLocaleDateString('pt-BR')}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className={`text-xs font-black ${t.value < 0 ? 'text-rose-500' : 'text-emerald-600'}`}>
                                            {t.value < 0 ? '-' : '+'} R$ {Math.abs(t.value).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                        </p>
                                        <p className="text-[7px] font-black text-gray-300 uppercase mt-1 opacity-0 group-hover:opacity-100 transition-opacity">Ver Recibo</p>
                                    </div>
                                </motion.div>
                            )) : (
                                <div className="py-20 text-center flex flex-col items-center gap-3">
                                    <DollarSign className="w-10 h-10 text-gray-100" />
                                    <p className="text-[10px] text-gray-400 font-bold uppercase italic tracking-widest">O Tesouro está silencioso...</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Insights / Uncle Duck */}
                <div className="lg:col-span-4 flex flex-col gap-4">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="p-6 rounded-[2rem] bg-gradient-to-br from-emerald-50/50 to-white/80 border border-emerald-100/30 flex flex-col gap-6 shadow-xl shadow-emerald-500/5"
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-2xl bg-emerald-600 flex items-center justify-center text-white shadow-lg shadow-emerald-200">
                                <DollarSign className="w-5 h-5" />
                            </div>
                            <div>
                                <h3 className="text-xs font-black text-gray-800 uppercase tracking-widest">Visão do Tio Patinhas</h3>
                                <p className="text-[8px] font-bold text-emerald-600 uppercase tracking-widest">Advisor Ativo</p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="p-4 bg-white border border-emerald-50 rounded-2xl relative shadow-sm">
                                <span className="absolute -top-2 left-4 px-2 py-0.5 bg-emerald-600 text-[7px] font-black text-white rounded uppercase tracking-widest leading-none">Insight</span>
                                <p className="text-[11px] text-gray-700 italic font-medium leading-relaxed">
                                    &quot;{data.stats.monthlyExpenses > 5000 ? 'Vivi, notei que o fluxo de caixa para Lazer subiu 15%. Que tal alinharmos com a fase lunar atual para investimentos?' : 'Excelente disciplina, Vivi. As despesas estão dentro da meta.'}&quot;
                                </p>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                                <div className="p-3 bg-white/50 border border-emerald-50 rounded-xl">
                                    <p className="text-[8px] font-black text-gray-400 uppercase mb-1">Status OCR</p>
                                    <div className="flex items-center gap-1.5">
                                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                        <span className="text-[10px] font-black text-emerald-600">LIVE</span>
                                    </div>
                                </div>
                                <div className="p-3 bg-white/50 border border-emerald-50 rounded-xl">
                                    <p className="text-[8px] font-black text-gray-400 uppercase mb-1">Previsão</p>
                                    <div className="flex items-center gap-1.5">
                                        <TrendingUp className="w-3 h-3 text-emerald-500" />
                                        <span className="text-[10px] font-black text-gray-700">+R$ 2.4k</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>
        </div>
    );
}
