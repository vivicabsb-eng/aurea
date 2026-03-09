'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    User,
    Save,
    RefreshCcw,
    UserPlus,
    Trash2,
    Check,
    // Heart,
    // Star,
    Sparkles
} from 'lucide-react';

interface Profile {
    id: string;
    name: string;
    bio: string;
    preferences: string;
    isActive?: boolean;
}

export default function ProfileSettings() {
    const [profiles, setProfiles] = useState<Profile[]>([]);
    const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        fetchProfiles();
    }, []);

    const fetchProfiles = async () => {
        setIsLoading(true);
        try {
            const res = await fetch('/api/profiles');
            const data = await res.json();
            setProfiles(data);
            if (data.length > 0) {
                // For now, the first one is our active one in lib/agents.ts
                setSelectedProfile(data[0]);
            } else {
                // Create a default if empty
                setSelectedProfile({ id: 'vivi-owner', name: 'Viviane Rodrigues', bio: '', preferences: '' });
            }
        } catch (error) {
            console.error('Failed to fetch profiles:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSave = async () => {
        if (!selectedProfile) return;
        setIsSaving(true);
        try {
            const res = await fetch('/api/profiles', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(selectedProfile)
            });
            if (res.ok) {
                alert('Essência Solar atualizada nos registros.');
                fetchProfiles();
            }
        } catch {
            alert('Erro ao sincronizar perfil.');
        } finally {
            setIsSaving(false);
        }
    };

    const createNewProfile = () => {
        const newP = { id: Math.random().toString(36).substr(2, 9), name: 'Nova Identidade', bio: '', preferences: '' };
        setSelectedProfile(newP);
    };

    if (isLoading) return <div className="p-10 text-center uppercase text-[10px] font-black tracking-widest text-aurea-sun animate-pulse">Sincronizando Identidades...</div>;

    return (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            {/* Profile List */}
            <div className="md:col-span-4 space-y-4">
                <div className="flex items-center justify-between px-2">
                    <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Identidades Registradas</h3>
                    <button
                        onClick={createNewProfile}
                        className="p-1.5 rounded-lg bg-aurea-sun/10 text-aurea-sun hover:bg-aurea-sun hover:text-white transition-all shadow-sm"
                    >
                        <UserPlus className="w-3.5 h-3.5" />
                    </button>
                </div>
                <div className="space-y-2">
                    {profiles.map((p) => (
                        <button
                            key={p.id}
                            onClick={() => setSelectedProfile(p)}
                            className={`w-full flex items-center gap-3 p-4 rounded-2xl transition-all text-left border ${selectedProfile?.id === p.id
                                ? 'bg-white border-aurea-sun/30 shadow-xl shadow-yellow-500/5'
                                : 'bg-white/40 border-transparent hover:bg-white/60 text-gray-500'
                                }`}
                        >
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${selectedProfile?.id === p.id ? 'bg-aurea-creme text-aurea-sun' : 'bg-gray-100 text-gray-400'}`}>
                                <User className="w-5 h-5" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-xs font-black text-gray-800 truncate uppercase tracking-tight">{p.name}</p>
                                <p className="text-[9px] text-gray-400 truncate font-bold uppercase tracking-widest">Nexus Solaris</p>
                            </div>
                            {selectedProfile?.id === p.id && <Check className="w-4 h-4 text-emerald-500" />}
                        </button>
                    ))}
                    {profiles.length === 0 && (
                        <div className="p-8 text-center bg-white/30 rounded-2xl border border-dashed border-aurea-peach/30">
                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest leading-relaxed">Nenhuma outra identidade detectada.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Profile Editor */}
            <div className="md:col-span-8">
                {selectedProfile && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="glass-card bg-white p-8 rounded-[2.5rem] border border-white shadow-2xl shadow-yellow-500/5 flex flex-col gap-6"
                    >
                        <div className="flex items-center justify-between border-b border-gray-100 pb-6">
                            <div className="flex items-center gap-4">
                                <div className="p-4 rounded-3xl bg-aurea-sun/10 text-aurea-sun relative">
                                    <User className="w-7 h-7" />
                                    <div className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-white rounded-full animate-pulse" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-black text-gray-800 tracking-tight uppercase">Configuração de Essência</h3>
                                    <p className="text-[10px] font-bold text-aurea-sun uppercase tracking-widest">Defina como os agentes percebem tua alma</p>
                                </div>
                            </div>
                            <button
                                onClick={handleSave}
                                disabled={isSaving}
                                className="flex items-center gap-2 px-6 py-3 bg-gray-800 text-white rounded-2xl text-xs font-black hover:bg-black transition-all shadow-lg active:scale-95 disabled:opacity-50 uppercase tracking-widest"
                            >
                                {isSaving ? <RefreshCcw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                                Sincronizar
                            </button>
                        </div>

                        <div className="space-y-6">
                            <div>
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 block">Nome de Manifestação</label>
                                <input
                                    type="text"
                                    value={selectedProfile.name}
                                    onChange={(e) => setSelectedProfile({ ...selectedProfile, name: e.target.value })}
                                    className="w-full h-14 bg-gray-50 border-none rounded-2xl px-6 text-sm font-bold text-gray-700 focus:ring-2 focus:ring-aurea-sun/30 outline-none uppercase"
                                    placeholder="Viviane Rodrigues"
                                />
                            </div>

                            <div>
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 block">Bio / Descrição (O que os agentes devem saber sobre você)</label>
                                <textarea
                                    value={selectedProfile.bio}
                                    onChange={(e) => setSelectedProfile({ ...selectedProfile, bio: e.target.value })}
                                    className="w-full h-32 bg-gray-50 border-none rounded-2xl p-6 text-xs text-gray-700 font-medium leading-relaxed focus:ring-2 focus:ring-aurea-sun/30 outline-none resize-none"
                                    placeholder="Ex: Sou astróloga, pesquisadora do oculto e mestre no Sistema Solaris..."
                                />
                            </div>

                            <div>
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 block">Preferências de Alinhamento (Tom, Estilo, Foco)</label>
                                <textarea
                                    value={selectedProfile.preferences}
                                    onChange={(e) => setSelectedProfile({ ...selectedProfile, preferences: e.target.value })}
                                    className="w-full h-24 bg-gray-50 border-none rounded-2xl p-6 text-xs text-gray-700 font-medium leading-relaxed focus:ring-2 focus:ring-aurea-sun/30 outline-none resize-none"
                                    placeholder="Ex: Gosto de respostas técnicas e cirúrgicas. Prefiro o Dr. Estranho para assuntos profundos..."
                                />
                            </div>
                        </div>

                        <div className="mt-4 pt-6 border-t border-gray-100 flex items-center justify-between">
                            <div className="flex items-center gap-2 text-aurea-sun">
                                <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                                <span className="text-[9px] font-black uppercase tracking-[0.2em] italic">Aurea Identity Sync</span>
                            </div>
                            <button className="text-rose-400 hover:text-rose-600 transition-colors">
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                    </motion.div>
                )}
            </div>
        </div>
    );
}
