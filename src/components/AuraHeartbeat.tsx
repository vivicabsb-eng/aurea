'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    Activity,
    // AlertTriangle,
    CloudCheck,
    Clock,
    Star,
    ChevronRight,
    Zap,
    AlertCircle,
    Check
} from 'lucide-react';
import Link from 'next/link';

interface Alert {
    severity: 'high' | 'medium' | 'low';
    title: string;
    date: string;
    description: string;
}

export default function AuraHeartbeat() {
    const [pulse, setPulse] = useState(false);
    const [currentTime, setCurrentTime] = useState(new Date());
    const [health, setHealth] = useState({ status: 'offline', uptime: 'N/A' });
    const [alerts, setAlerts] = useState<Alert[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const interval = setInterval(() => {
            setPulse(p => !p);
            setCurrentTime(new Date());
        }, 1500);

        const fetchData = async () => {
            try {
                const [hRes, aRes] = await Promise.all([
                    fetch('/api/health'),
                    fetch('/api/astrology?previsional=true')
                ]);
                const hData = await hRes.json();
                const aData = await aRes.json();
                setHealth(hData);
                setAlerts(aData.alerts || []);
            } catch (err) {
                console.error('Heartbeat fetch error:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
        const syncInterval = setInterval(fetchData, 300000); // 5 min sync

        return () => {
            clearInterval(interval);
            clearInterval(syncInterval);
        };
    }, []);

    return (
        <div className="flex flex-col gap-4">
            {/* System Heartbeat Card */}
            <div className="glass-card p-4 rounded-[2rem] bg-white/40 border border-white/60 shadow-xl relative overflow-hidden">
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                        <div className="relative">
                            <Activity className={`w-4 h-4 transition-all duration-300 ${health.status === 'online' ? (pulse ? 'scale-125 text-emerald-500' : 'scale-90 text-emerald-400') : 'text-rose-500'}`} />
                            {health.status === 'online' && (
                                <div className={`absolute inset-0 bg-emerald-400 rounded-full blur-md transition-all duration-700 ${pulse ? 'opacity-40 scale-150' : 'opacity-0 scale-50'}`} />
                            )}
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-gray-800">System Heartbeat</span>
                    </div>
                    <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full border ${health.status === 'online' ? 'bg-emerald-50 border-emerald-100' : 'bg-rose-50 border-rose-100'}`}>
                        <div className={`w-1 h-1 rounded-full animate-pulse ${health.status === 'online' ? 'bg-emerald-500' : 'bg-rose-500'}`} status-online={health.status === 'online'} />
                        <span className={`text-[8px] font-black uppercase tracking-tight ${health.status === 'online' ? 'text-emerald-700' : 'text-rose-700'}`}>
                            {health.status === 'online' ? 'Vitals Stable' : 'Check Link'}
                        </span>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-2 mt-4">
                    <div className="p-2.5 bg-white/60 rounded-2xl border border-white/40 shadow-sm flex flex-col gap-1">
                        <div className="flex items-center gap-1.5">
                            <CloudCheck className="w-3 h-3 text-aurea-sun" />
                            <span className="text-[8px] font-bold text-gray-500 uppercase tracking-widest">Backup Cloud</span>
                        </div>
                        <p className="text-[9px] font-black text-gray-800">SYNCED 100%</p>
                    </div>
                    <div className="p-2.5 bg-white/60 rounded-2xl border border-white/40 shadow-sm flex flex-col gap-1">
                        <div className="flex items-center gap-1.5">
                            <Clock className="w-3 h-3 text-aurea-sun" />
                            <span className="text-[8px] font-bold text-gray-500 uppercase tracking-widest">Tempo Local</span>
                        </div>
                        <p className="text-[9px] font-black text-gray-800 uppercase">
                            {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                    </div>
                </div>
            </div>

            {/* Cosmic Alerts Section */}
            <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between px-2 mb-1">
                    <div className="flex items-center gap-2">
                        <Zap className="w-3.5 h-3.5 text-aurea-sun fill-current" />
                        <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-800">Alertas Astrais</h3>
                    </div>
                    <span className="text-[8px] font-bold text-aurea-sun/80 tracking-widest">PREVISIONAL</span>
                </div>

                <div className="flex flex-col gap-2">
                    {loading ? (
                        <div className="flex flex-col gap-2 animate-pulse">
                            <div className="h-12 bg-white/40 rounded-2xl border border-white/60" />
                            <div className="h-12 bg-white/40 rounded-2xl border border-white/60" />
                        </div>
                    ) : alerts.length === 0 ? (
                        <div className="p-4 bg-white/30 border border-dashed border-gray-100 rounded-2xl flex flex-col items-center justify-center opacity-40">
                            <Check className="w-5 h-5 mb-1 text-emerald-500" />
                            <span className="text-[8px] font-black uppercase tracking-widest">Sem alertas críticos</span>
                        </div>
                    ) : (
                        alerts.map((alert, idx) => (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                whileHover={{ scale: 1.02, x: 4 }}
                                className={`p-3 rounded-2xl border flex flex-col gap-1 transition-all shadow-sm ${alert.severity === 'high'
                                    ? 'bg-rose-50 border-rose-100'
                                    : 'bg-indigo-50/50 border-indigo-100 hover:bg-indigo-50'
                                    }`}
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        {alert.severity === 'high' ? <AlertCircle className="w-3 h-3 text-rose-500" /> : <Star className="w-3 h-3 text-indigo-500" />}
                                        <span className="text-[10px] font-black text-gray-800 uppercase tracking-tight line-clamp-1">{alert.title}</span>
                                    </div>
                                    <span className="text-[8px] font-bold text-gray-400 shrink-0">{alert.date}</span>
                                </div>
                                <p className="text-[9px] text-gray-500 leading-tight font-medium italic mt-0.5 line-clamp-2">
                                    &quot;{alert.description}&quot;
                                </p>
                            </motion.div>
                        ))
                    )}
                </div>

                <Link href="/astrology" className="flex items-center justify-center gap-2 py-2 mt-1 rounded-xl bg-aurea-sun/5 border border-aurea-sun/10 hover:bg-aurea-sun/10 transition-all group">
                    <span className="text-[8px] font-black text-aurea-sun uppercase tracking-[0.2em] group-hover:tracking-[0.3em] transition-all">Ver Calendário Efeméride</span>
                    <ChevronRight className="w-3 h-3 text-aurea-sun group-hover:translate-x-1 transition-all" />
                </Link>
            </div>
        </div>
    );
}
