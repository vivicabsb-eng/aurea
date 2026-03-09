'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Calendar as CalendarIcon,
    CheckCircle2,
    AlertCircle,
    Clock,
    ChevronRight,
    Plus,
    X,
    Send
    // Tag
} from 'lucide-react';
import Link from 'next/link';

interface SincroniaItem {
    id: string;
    summary?: string;
    content?: string;
    start?: string;
    type: 'event' | 'task';
    overdue?: boolean;
    allDay?: boolean;
    source?: string;
    priority?: number;
}

interface SincroniaData {
    events: SincroniaItem[];
    tasks: SincroniaItem[];
}

export default function Sincronia() {
    const [data, setData] = useState<SincroniaData>({ events: [], tasks: [] });
    const [loading, setLoading] = useState(true);
    const [showAdd, setShowAdd] = useState(false);
    const [newItem, setNewItem] = useState({ summary: '', type: 'event' as 'event' | 'task' });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const fetchData = async () => {
        try {
            const res = await fetch('/api/sincronia');
            const json = await res.json();
            setData(json);
        } catch (err) {
            console.error('Error fetching sincronia:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 60000); // 1 min sync
        return () => clearInterval(interval);
    }, []);

    const handleAdd = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newItem.summary.trim()) return;

        setIsSubmitting(true);
        try {
            const res = await fetch('/api/sincronia', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    type: newItem.type,
                    summary: newItem.summary
                })
            });
            if (res.ok) {
                setNewItem({ summary: '', type: 'event' });
                setShowAdd(false);
                fetchData();
            }
        } catch (err) {
            console.error('Error adding item:', err);
        } finally {
            setIsSubmitting(false);
        }
    };

    const allItems: SincroniaItem[] = [
        ...data.events.map(ev => ({ ...ev, type: 'event' as const })),
        ...data.tasks.map(t => ({ ...t, type: 'task' as const }))
    ].sort((a, b) => {
        const timeA = a.type === 'event' && a.start ? new Date(a.start).getTime() : 0;
        const timeB = b.type === 'event' && b.start ? new Date(b.start).getTime() : 0;
        return timeA - timeB;
    });

    if (loading) {
        return (
            <div className="flex-1 flex items-center justify-center min-h-[100px]">
                <div className="w-5 h-5 border-2 border-aurea-sun border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-3 h-full overflow-hidden">
            <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                    <CalendarIcon className="w-4 h-4 text-aurea-sun" />
                    <h2 className="text-sm font-black text-gray-800 tracking-tight">Ritual Diário</h2>
                </div>
                <div className="flex items-center gap-2">
                    <p className="text-[9px] font-bold text-aurea-sun/80 uppercase tracking-widest">{allItems.length} Sincronias</p>
                    <button
                        onClick={() => setShowAdd(!showAdd)}
                        className={`p-1 rounded-lg transition-all ${showAdd ? 'bg-rose-50 text-rose-500 rotate-90' : 'bg-aurea-sun/10 text-aurea-sun hover:scale-110'}`}
                    >
                        {showAdd ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                    </button>
                </div>
            </div>

            <AnimatePresence>
                {showAdd && (
                    <motion.form
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        onSubmit={handleAdd}
                        className="overflow-hidden mb-2"
                    >
                        <div className="p-3 bg-white/60 border border-aurea-peach/30 rounded-2xl flex flex-col gap-2 shadow-inner">
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={() => setNewItem({ ...newItem, type: 'event' })}
                                    className={`flex-1 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest transition-all ${newItem.type === 'event' ? 'bg-arcane-gold text-white shadow-sm' : 'bg-white/50 text-gray-400'}`}
                                >
                                    Compromisso
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setNewItem({ ...newItem, type: 'task' })}
                                    className={`flex-1 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest transition-all ${newItem.type === 'task' ? 'bg-slate-800 text-white shadow-sm' : 'bg-white/50 text-gray-400'}`}
                                >
                                    Tarefa
                                </button>
                            </div>
                            <div className="relative">
                                <input
                                    autoFocus
                                    placeholder={newItem.type === 'event' ? "O que acontecerá hoje?" : "O que precisas concluir?"}
                                    className="w-full bg-white/80 border border-arcane-gold/10 rounded-xl px-3 py-2 text-[10px] font-medium focus:outline-none focus:border-arcane-gold/40 transition-all pr-10"
                                    value={newItem.summary}
                                    onChange={(e) => setNewItem({ ...newItem, summary: e.target.value })}
                                />
                                <button
                                    type="submit"
                                    disabled={!newItem.summary.trim() || isSubmitting}
                                    className="absolute right-2 top-1.5 p-1 bg-aurea-sun text-white rounded-lg hover:bg-aurea-sun/80 transition-all disabled:opacity-50"
                                >
                                    <Send className="w-3 h-3" />
                                </button>
                            </div>
                        </div>
                    </motion.form>
                )}
            </AnimatePresence>

            <div className="flex-1 overflow-y-auto pr-1 space-y-2 scrollbar-none">
                {allItems.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center p-4">
                        <CheckCircle2 className="w-8 h-8 text-aurea-sun/40 mb-2" />
                        <p className="text-[11px] font-medium text-aurea-sun/80 italic">O dia está livre, Vivi. Desfrute do momento.</p>
                    </div>
                ) : (
                    allItems.map((item, i) => (
                        <motion.div
                            key={`${item.type}-${item.id}`}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.1 }}
                            whileHover={{ x: 4 }}
                            className={`p-3.5 rounded-2xl border ${item.overdue ? 'bg-rose-900/5 border-rose-900/20' : 'bg-white/80 border-arcane-gold/10'
                                } shadow-sm flex items-start gap-4 group hover:border-arcane-gold/40 hover:bg-white transition-all duration-300`}
                        >
                            <div className={`mt-0.5 p-2 rounded-xl ${item.type === 'event'
                                ? 'bg-amber-50 text-arcane-gold shadow-sm'
                                : 'bg-slate-50 text-slate-400 group-hover:text-arcane-gold group-hover:bg-amber-50 transition-colors'}`}>
                                {item.type === 'event' ? <Clock className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-2">
                                    <p className={`text-[11px] font-bold leading-tight text-arcane-ink line-clamp-2 ${item.overdue ? 'text-rose-900' : ''}`}>
                                        {item.summary || item.content}
                                    </p>
                                    {item.overdue && <AlertCircle className="w-3 h-3 text-rose-500 shrink-0 animate-pulse" />}
                                    {item.source === 'local' && (
                                        <div className="px-1.5 py-0.5 bg-indigo-50 border border-indigo-100 rounded-md">
                                            <span className="text-[7px] font-black text-indigo-500 uppercase">SOLARIS</span>
                                        </div>
                                    )}
                                </div>
                                <div className="flex items-center gap-2 mt-1.5">
                                    <p className="text-[9px] font-bold text-arcane-gold/70 uppercase tracking-widest">
                                        {item.type === 'event'
                                            ? (item.allDay ? 'Energia de Dia Inteiro' : (item.start ? new Date(item.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Horário Pendente'))
                                            : (item.overdue ? 'Portal Pendente' : 'Frequência de Hoje')}
                                    </p>
                                    {item.priority === 4 && (
                                        <div className="flex gap-0.5">
                                            <span className="w-1 h-1 rounded-full bg-arcane-gold animate-ping" />
                                            <span className="w-1 h-1 rounded-full bg-arcane-gold" />
                                        </div>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    ))
                )}
            </div>

            <Link href="/board" className="mt-2 w-full py-2.5 bg-white/40 border border-aurea-peach/30 hover:bg-white/60 rounded-xl flex items-center justify-center gap-2 group transition-all shadow-sm">
                <span className="text-[9px] font-black text-gray-500 group-hover:text-gray-800 uppercase tracking-widest transition-colors">Visualizar Planejamento</span>
                <ChevronRight className="w-3 h-3 text-aurea-sun group-hover:translate-x-1 transition-all" />
            </Link>
        </div>
    );
}
