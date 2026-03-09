'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, ShieldCheck, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function LoginPage() {
    const router = useRouter();
    const [password, setPassword] = useState('');
    const [error, setError] = useState(false);
    const [showHint, setShowHint] = useState(false);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setIsMounted(true);
        const auth = localStorage.getItem('aurea_auth');
        if (auth === 'true') router.replace('/');
    }, [router]);

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (password === 'solaris2026') {
            localStorage.setItem('aurea_auth', 'true');
            router.replace('/');
        } else {
            setError(true);
            setPassword('');
            setTimeout(() => setError(false), 2000);
        }
    };

    if (!isMounted) return null;

    return (
        <div className="min-h-screen bg-aurea-creme flex items-center justify-center p-6 relative overflow-hidden">
            {/* Background Solar Mandala */}
            <div className="absolute top-[-200px] left-[-200px] w-[800px] h-[800px] opacity-10 pointer-events-none">
                <div className="w-full h-full border-[1.5px] border-aurea-sun rounded-full mandala-rotate opacity-30 flex items-center justify-center">
                    <div className="w-[60%] h-[60%] border-[2px] border-aurea-sun rounded-full opacity-70 solar-pulse" />
                </div>
            </div>

            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-md w-full glass-card p-10 rounded-[2.5rem] relative z-10 pastel-shadow text-center"
            >
                <div className="mb-8 flex flex-col items-center">
                    <div className="w-16 h-16 bg-aurea-sun rounded-full flex items-center justify-center shadow-xl shadow-yellow-200 mb-4">
                        <ShieldCheck className="text-white w-9 h-9" />
                    </div>
                    <h1 className="text-3xl font-bold text-gray-800 tracking-tight">Aurea System</h1>
                    <p className="text-sm text-gray-500 font-medium mt-2">Proteção Solaris Ativa</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-6">
                    <div className="relative group">
                        <div className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${error ? 'text-red-500' : 'text-gray-400 group-focus-within:text-aurea-sun'}`}>
                            <Lock className="w-5 h-5" />
                        </div>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Chave de Acesso Solaris"
                            className={`w-full bg-white/50 border-2 rounded-2xl py-4 pl-12 pr-4 outline-none transition-all font-semibold ${error ? 'border-red-300 ring-4 ring-red-500/10' : 'border-white/80 focus:border-aurea-sun focus:ring-4 focus:ring-aurea-sun/10'
                                }`}
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-aurea-sun text-gray-800 font-bold py-4 rounded-2xl shadow-lg shadow-yellow-200 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 group"
                    >
                        Acessar Oráculo
                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </button>
                </form>

                <div className="mt-6 flex flex-col items-center gap-2">
                    <button
                        onClick={() => setShowHint(!showHint)}
                        className="text-xs text-gray-400 hover:text-aurea-sun transition-colors font-semibold uppercase tracking-wider"
                    >
                        Esqueci a Chave Solaris?
                    </button>
                    <AnimatePresence>
                        {showHint && (
                            <motion.p
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="text-[10px] text-aurea-sun/80 font-bold italic"
                            >
                                Dica: O segredo está no &quot;Ano da Luz Solaris&quot; (2026).
                            </motion.p>
                        )}
                    </AnimatePresence>
                </div>

                <p className="mt-8 text-[10px] text-gray-400 font-bold uppercase tracking-widest leading-relaxed">
                    Isolamento NanoClaw em vigor.<br />Monitoramento pelo Dr. Estranho.
                </p>
            </motion.div>
        </div>
    );
}
