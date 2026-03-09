'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Save, RefreshCcw, Sparkles } from 'lucide-react';

interface Profile {
    id: string;
    name: string;
    bio: string;
    preferences: string;
}

export default function ProfilePage() {
    const [profile, setProfile] = useState<Profile | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        setIsLoading(true);
        try {
            const res = await fetch('/api/profiles');
            const data = await res.json();
            if (data && data.length > 0) {
                setProfile(data[0]);
            } else {
                setProfile({ id: 'vivi-owner', name: 'Viviane Rodrigues', bio: '', preferences: '' });
            }
        } catch (error) {
            console.error('Failed to fetch profile:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSave = async () => {
        if (!profile) return;
        setIsSaving(true);
        try {
            const res = await fetch('/api/profiles', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(profile)
            });
            if (res.ok) {
                alert('Sua Essência Solar foi atualizada.');
            }
        } catch {
            alert('Erro ao sincronizar perfil.');
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) return <div className="p-10 flex items-center justify-center"><RefreshCcw className="w-6 h-6 animate-spin text-aurea-sun" /></div>;

    return (
        <div className="max-w-4xl mx-auto flex flex-col gap-8 h-full overflow-y-auto scrollbar-none pb-20">
            <header className="flex flex-col gap-2">
                <div className="flex items-center gap-3">
                    <div className="p-3 rounded-2xl bg-aurea-sun/10 text-aurea-sun shadow-sm">
                        <User className="w-6 h-6" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-black text-gray-800 tracking-tight">Identidade Pessoal</h2>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">Seu núcleo dentro do Sistema Aurea</p>
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {profile && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="col-span-1 md:col-span-2 glass-card bg-white p-8 rounded-[2.5rem] border border-white shadow-xl shadow-yellow-500/5 flex flex-col gap-6"
                    >
                        <div className="flex items-center justify-between border-b border-gray-100 pb-6">
                            <div>
                                <h3 className="text-lg font-black text-gray-800 tracking-tight uppercase">Contexto Pessoal</h3>
                                <p className="text-[10px] font-bold text-aurea-sun uppercase tracking-widest">A fundação da sua alma no sistema</p>
                            </div>
                            <button
                                onClick={handleSave}
                                disabled={isSaving}
                                className="flex items-center gap-2 px-6 py-3 bg-gray-800 text-white rounded-2xl text-xs font-black hover:bg-black transition-all shadow-md uppercase tracking-widest"
                            >
                                {isSaving ? <RefreshCcw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                                Salvar Essência
                            </button>
                        </div>

                        <div className="space-y-6">
                            <div>
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 block">Como os Agentes Te Chamam</label>
                                <input
                                    type="text"
                                    value={profile.name}
                                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                                    className="w-full h-14 bg-gray-50 border-none rounded-2xl px-6 text-sm font-bold text-gray-700 focus:ring-2 focus:ring-aurea-sun/30 outline-none uppercase"
                                />
                            </div>

                            <div>
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 block">Sua História / Identidade (Bio)</label>
                                <textarea
                                    value={profile.bio}
                                    onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                                    className="w-full h-32 bg-gray-50 border-none rounded-2xl p-6 text-xs text-gray-700 font-medium leading-relaxed focus:ring-2 focus:ring-aurea-sun/30 outline-none resize-none"
                                />
                            </div>

                            <div>
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 block">Diretrizes (Como os agentes devem se comportar com você)</label>
                                <textarea
                                    value={profile.preferences}
                                    onChange={(e) => setProfile({ ...profile, preferences: e.target.value })}
                                    className="w-full h-24 bg-gray-50 border-none rounded-2xl p-6 text-xs text-gray-700 font-medium leading-relaxed focus:ring-2 focus:ring-aurea-sun/30 outline-none resize-none"
                                />
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* Future Sub-Boards Placeholders */}
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="glass-card bg-emerald-50/50 p-6 rounded-[2rem] border border-emerald-100 flex flex-col justify-center items-center text-center opacity-60 hover:opacity-100 transition-opacity"
                >
                    <Sparkles className="w-6 h-6 text-emerald-400 mb-2" />
                    <h4 className="text-xs font-black text-emerald-800 uppercase tracking-widest">Finanças Pessoais</h4>
                    <p className="text-[9px] text-emerald-600 font-medium mt-2">Configurações específicas para interações de patrimônio com Uncle Duck (Em Breve)</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="glass-card bg-indigo-50/50 p-6 rounded-[2rem] border border-indigo-100 flex flex-col justify-center items-center text-center opacity-60 hover:opacity-100 transition-opacity"
                >
                    <Sparkles className="w-6 h-6 text-indigo-400 mb-2" />
                    <h4 className="text-xs font-black text-indigo-800 uppercase tracking-widest">Mapas Astrais</h4>
                    <p className="text-[9px] text-indigo-600 font-medium mt-2">Guarde seus mapas natais e trânsitos pessoais para consultas rápidas (Em Breve)</p>
                </motion.div>
            </div>
        </div>
    );
}
