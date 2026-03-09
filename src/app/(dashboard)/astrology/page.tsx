/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Sun, Compass, ShieldCheck, Zap, Info } from 'lucide-react';
import AstronomyMandala from '@/components/AstronomyMandala';

// Symbols for planets and signs
const PLANET_SYMBOLS: Record<string, string> = {
    'Sol': '☉', 'Lua': '☽', 'Mercúrio': '☿', 'Vênus': '♀', 'Marte': '♂',
    'Júpiter': '♃', 'Saturno': '♄', 'Urano': '♅', 'Netuno': '♆', 'Plutão': '♇',
    'Nodo Norte': '☊', 'Lilith': '⚸', 'Quíron': '⚷'
};

const SIGN_SYMBOLS: Record<string, string> = {
    'Áries': '♈', 'Touro': '♉', 'Gêmeos': '♊', 'Câncer': '♋', 'Leão': '♌', 'Virgem': '♍',
    'Libra': '♎', 'Escorpião': '♏', 'Sagitário': '♐', 'Capricórnio': '♑', 'Aquário': '♒', 'Peixes': '♓'
};

export default function AstrologyPage() {
    const [data, setData] = React.useState<Record<string, any> | null>(null);
    const [loading, setLoading] = React.useState(true);

    React.useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await fetch('/api/astrology');
                const json = await res.json();
                setData(json);
            } catch (err) {
                console.error('Error fetching astrology:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) {
        return (
            <div className="h-full flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-2 border-aurea-sun border-t-transparent rounded-full animate-spin" />
                    <p className="text-[10px] font-black text-aurea-sun uppercase tracking-[0.2em] animate-pulse">Sincronizando Efemérides...</p>
                </div>
            </div>
        );
    }

    const { planetPositions, natalAspects, numerology, aureaAdvice } = data || {};

    return (
        <div className="h-full overflow-y-auto scrollbar-none space-y-4 pb-12 pr-1">
            <header className="flex flex-col gap-0.5">
                <div className="flex items-center gap-2">
                    <Compass className="w-4 h-4 text-aurea-sun" />
                    <h2 className="text-lg font-black text-gray-800 tracking-tight">Observatório Solaris</h2>
                </div>
                <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                    <span className="w-1 h-1 rounded-full bg-emerald-500 shadow-sm" />
                    Precisão Cirúrgica • {new Date().toLocaleDateString('pt-BR')}
                </p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Mandala / Graphic Chart */}
                <div className="lg:col-span-5 flex flex-col gap-4">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="glass-card p-6 rounded-[2rem] bg-white/60 border border-white shadow-xl shadow-yellow-500/5 relative overflow-hidden flex flex-col items-center"
                    >
                        <div className="absolute top-4 left-6 flex flex-col">
                            <h3 className="text-[9px] font-black text-gray-800 uppercase tracking-[0.2em]">Mandala de Aurea</h3>
                            <p className="text-[7px] text-aurea-sun font-bold uppercase tracking-widest">Tropical • Placidus</p>
                        </div>

                        <AstronomyMandala planets={planetPositions || []} />

                        <div className="mt-2 w-full grid grid-cols-6 gap-y-2 opacity-30 px-4 pt-4 border-t border-dashed border-aurea-sun/20">
                            {Object.entries(SIGN_SYMBOLS).map(([sign, sym]) => (
                                <div key={sign} className="flex flex-col items-center gap-0.5">
                                    <span className="text-[10px] font-bold">{sym}</span>
                                    <span className="text-[6px] font-black uppercase tracking-tighter">{sign.slice(0, 3)}</span>
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    {/* Quick Numerology Widget */}
                    <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-5 rounded-[1.5rem] bg-white border border-indigo-50 shadow-lg shadow-indigo-500/5 flex items-center justify-between"
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-lg font-black text-indigo-600">
                                {numerology?.value || '9'}
                            </div>
                            <div>
                                <h4 className="text-[9px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Vibração Numerológica</h4>
                                <p className="text-xs font-black text-gray-800">{numerology?.name || 'A Conclusão'}</p>
                            </div>
                        </div>
                        <Info className="w-3.5 h-3.5 text-gray-300" />
                    </motion.div>
                </div>

                {/* Technical Planet Data */}
                <div className="lg:col-span-7 flex flex-col gap-4">
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="glass-card p-5 rounded-[1.5rem] bg-white/60 border border-white shadow-xl shadow-blue-500/5"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-[10px] font-black text-gray-800 uppercase tracking-widest flex items-center gap-2">
                                <Zap className="w-3 h-3 text-aurea-sun" />
                                Posicionamentos Técnicos
                            </h3>
                            <button className="text-[8px] font-black text-aurea-sun uppercase tracking-widest hover:underline">Download Efemérides</button>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                            {planetPositions?.map((p: any) => (
                                <div key={p.name} className="p-3 bg-white/80 rounded-2xl border border-gray-50 flex flex-col gap-1.5 hover:border-aurea-sun/30 transition-all group">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <span className={`text-sm font-bold ${p.color || 'text-gray-800'}`}>{p.symbol}</span>
                                            <span className="text-[9px] font-black text-gray-800 truncate uppercase">{p.name}</span>
                                        </div>
                                        {p.isRetrograde && (
                                            <span className="text-[7px] px-1 bg-rose-50 text-rose-500 font-black rounded uppercase">Rx</span>
                                        )}
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <p className="text-[10px] font-bold text-gray-700">{Math.floor(p.deg)}° {SIGN_SYMBOLS[p.sign]}</p>
                                        <p className="text-[8px] font-black text-gray-400 uppercase tracking-tighter">Casa {p.house}</p>
                                    </div>
                                    <div className="h-0.5 w-full bg-gray-50 rounded-full overflow-hidden">
                                        <div className="h-full bg-aurea-sun/40" style={{ width: `${(p.deg / 30) * 100}%` }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    {/* Natal Dynamics */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="glass-card p-5 rounded-[1.5rem] bg-gradient-to-br from-amber-50/20 to-white/60 border border-white shadow-xl shadow-amber-500/10"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-[10px] font-black text-gray-800 uppercase tracking-widest flex items-center gap-2">
                                <ShieldCheck className="w-3 h-3 text-amber-500" />
                                Dinâmica de Trânsitos Natal
                            </h3>
                            <div className="text-[8px] font-bold text-gray-400 uppercase tracking-widest italic">{planetPositions?.length} astros ativos</div>
                        </div>

                        <div className="space-y-2">
                            {natalAspects?.map((a: any, i: number) => (
                                <div key={i} className="flex items-start gap-4 p-3 bg-white/40 rounded-2xl border border-amber-100/30 hover:bg-white transition-all group">
                                    <div className="pt-1">
                                        <div className="w-8 h-8 rounded-full bg-amber-50 border border-amber-100 flex items-center justify-center text-xs text-amber-600">
                                            {PLANET_SYMBOLS[a.planetCurrent] || '★'}
                                        </div>
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center justify-between mb-1">
                                            <p className="text-[10px] font-black text-gray-800 uppercase tracking-tighter">
                                                {a.planetCurrent} Trânsito <span className="text-amber-500 mx-1">{a.type}</span> {a.planetNatal} Natal
                                            </p>
                                            <span className="text-[8px] font-black text-gray-400 bg-gray-100/50 px-1.5 py-0.5 rounded leading-none italic">Orb: {a.orb}°</span>
                                        </div>
                                        <p className="text-[10px] text-gray-600 leading-relaxed italic">{a.meaning}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Bottom Insight Feed */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="p-5 rounded-[2rem] bg-white border border-gray-100 shadow-xl shadow-gray-400/5"
                >
                    <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Significados de Posição</h3>
                    <div className="space-y-3">
                        <div className="flex items-center gap-3">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            <p className="text-[10px] text-gray-600 leading-snug">O Sol atual em <strong>{planetPositions?.[0]?.sign}</strong> ilumina áreas de {planetPositions?.[0]?.house === 'I' ? 'auto-expressão' : 'foco externo'}.</p>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                            <p className="text-[10px] text-gray-600 leading-snug">A Lua em <strong>{planetPositions?.[1]?.sign}</strong> ativa a sensibilidade na Casa {planetPositions?.[1]?.house}.</p>
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="p-6 rounded-[2rem] bg-aurea-sun text-white shadow-xl shadow-yellow-500/20 relative overflow-hidden"
                >
                    <div className="absolute -top-4 -right-4 opacity-10">
                        <Sun className="w-24 h-24" />
                    </div>
                    <div className="relative z-10">
                        <h3 className="text-[9px] font-black uppercase tracking-[0.2em] mb-4 text-white/80 italic flex items-center gap-2">
                            <span className="w-4 h-px bg-white/40" /> Conselhos da Aurea
                        </h3>
                        <p className="text-xs font-black leading-relaxed italic pr-8">
                            &quot;{aureaAdvice || 'O céu de hoje pede alinhamento entre sua vontade (Sol) e sua base emocional (Lua).'}&quot;
                        </p>
                        <p className="text-[10px] font-bold text-white/60 text-right mt-2">— Aurea</p>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
