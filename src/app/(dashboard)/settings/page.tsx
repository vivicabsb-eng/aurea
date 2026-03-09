'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Save, RefreshCcw, ShieldCheck, Cpu, Database, Trash2, ArrowRight, Settings as SettingsIcon } from 'lucide-react';

interface Agent {
    id: string;
    name: string;
    config: {
        provider: string;
        model: string;
        temperature: number;
        max_tokens: number;
        fallback?: {
            provider: string;
            model: string;
        };
    };
}

export default function SettingsPage() {
    const [agents, setAgents] = useState<Agent[]>([]);
    const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [activeTab, setActiveTab] = useState<'config' | 'persona'>('config');
    const [persona, setPersona] = useState('');
    const [knowledge, setKnowledge] = useState('');

    useEffect(() => {
        fetchAgents();
    }, []);

    useEffect(() => {
        if (selectedAgent) {
            fetchPersona(selectedAgent.id);
        }
    }, [selectedAgent]);

    const fetchAgents = async () => {
        setIsLoading(true);
        try {
            const res = await fetch('/api/agents');
            const data = await res.json();
            setAgents(data);
            if (data.length > 0) setSelectedAgent(data[0]);
        } catch (error) {
            console.error('Failed to fetch agents:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchPersona = async (id: string) => {
        try {
            const res = await fetch(`/api/agent/${id}/persona`);
            const data = await res.json();
            setPersona(data.persona || '');
            setKnowledge(data.knowledge || '');
        } catch (error) {
            console.error('Failed to fetch persona:', error);
        }
    };

    const handleSave = async () => {
        if (!selectedAgent) return;
        setIsSaving(true);
        try {
            // Save Config
            const configRes = await fetch(`/api/agent/${selectedAgent.id}/config`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(selectedAgent.config)
            });

            // Save Persona & Knowledge
            const personaRes = await fetch(`/api/agent/${selectedAgent.id}/persona`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ persona, knowledge })
            });

            if (configRes.ok && personaRes.ok) {
                alert(`Configurações de ${selectedAgent.name} salvas com sucesso!`);
                fetchAgents();
            }
        } catch {
            alert('Erro ao salvar configurações.');
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <RefreshCcw className="w-8 h-8 text-aurea-sun animate-spin" />
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-10">
            <header className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-3 rounded-2xl bg-gray-800 text-white shadow-lg">
                            <SettingsIcon className="w-6 h-6" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-black text-gray-800 tracking-tight">Centro de Comando Solaris</h2>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">Configuração técnica dos portais de consciência</p>
                        </div>
                    </div>

                    <div className="flex bg-white/50 p-1 rounded-2xl border border-white">
                        <button
                            onClick={() => setActiveTab('config')}
                            className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'config' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                        >
                            Parâmetros
                        </button>
                        <button
                            onClick={() => setActiveTab('persona')}
                            className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'persona' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                        >
                            Especialistas
                        </button>
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                {/* Agent List */}
                <div className="md:col-span-4 space-y-3">
                    <h3 className="text-[11px] font-black text-gray-400 uppercase tracking-widest px-2 mb-4">Especialistas</h3>
                    {agents.map((agent) => (
                        <button
                            key={agent.id}
                            onClick={() => setSelectedAgent(agent)}
                            className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all text-left ${selectedAgent?.id === agent.id
                                ? 'bg-white shadow-xl shadow-yellow-500/5 border border-aurea-sun/20 translate-x-1'
                                : 'hover:bg-white/50 text-gray-500 border border-transparent'}`}
                        >
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${selectedAgent?.id === agent.id ? 'bg-aurea-creme text-aurea-sun' : 'bg-gray-100 text-gray-400'}`}>
                                <Cpu className="w-5 h-5" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className={`text-sm font-bold truncate ${selectedAgent?.id === agent.id ? 'text-gray-800' : 'text-gray-500'}`}>{agent.name}</p>
                                <p className="text-[9px] uppercase tracking-wider font-medium opacity-60 truncate">{agent.config.provider} / {agent.config.model}</p>
                            </div>
                            {selectedAgent?.id === agent.id && <ArrowRight className="w-4 h-4 text-aurea-sun" />}
                        </button>
                    ))}
                </div>

                {/* Agent Editor */}
                <div className="md:col-span-8">
                    <AnimatePresence mode="wait">
                        {selectedAgent && (
                            <motion.div
                                key={`${selectedAgent.id}-${activeTab}`}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="glass-card bg-white p-8 rounded-[2.5rem] border border-white shadow-2xl shadow-yellow-500/5 flex flex-col gap-8"
                            >
                                <div className="flex items-center justify-between border-b border-gray-100 pb-6">
                                    <div className="flex items-center gap-4">
                                        <div className="p-4 rounded-3xl bg-aurea-sun/10 text-aurea-sun">
                                            {activeTab === 'config' ? <ShieldCheck className="w-7 h-7" /> : <Database className="w-7 h-7" />}
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-black text-gray-800">{selectedAgent.name}</h3>
                                            <p className="text-[10px] font-bold text-aurea-sun uppercase tracking-widest">
                                                {activeTab === 'config' ? 'Ajustes de Parâmetros de Redes Neurais' : 'Edição de Persona e Conhecimento Direto'}
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={handleSave}
                                        disabled={isSaving}
                                        className="flex items-center gap-2 px-6 py-3 bg-gray-800 text-white rounded-2xl text-xs font-black hover:bg-black transition-all shadow-lg active:scale-95 disabled:opacity-50"
                                    >
                                        {isSaving ? <RefreshCcw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                                        SALVAR ALTERAÇÕES
                                    </button>
                                </div>

                                {activeTab === 'config' ? (
                                    <>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                            <div className="space-y-6">
                                                <div>
                                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 block">Provedor Principal</label>
                                                    <select
                                                        value={selectedAgent.config.provider}
                                                        onChange={(e) => setSelectedAgent({ ...selectedAgent, config: { ...selectedAgent.config, provider: e.target.value } })}
                                                        className="w-full h-14 bg-gray-50 border-none rounded-2xl px-6 text-sm font-bold text-gray-700 focus:ring-2 focus:ring-aurea-sun/30 outline-none"
                                                    >
                                                        <option value="google">Google AI Studio</option>
                                                        <option value="openrouter">OpenRouter</option>
                                                        <option value="openai">OpenAI (Direct Path)</option>
                                                        <option value="groq">Groq (Llama scaling)</option>
                                                    </select>
                                                </div>

                                                <div>
                                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 block">Modelo Ativo</label>
                                                    <input
                                                        type="text"
                                                        value={selectedAgent.config.model}
                                                        onChange={(e) => setSelectedAgent({ ...selectedAgent, config: { ...selectedAgent.config, model: e.target.value } })}
                                                        className="w-full h-14 bg-gray-50 border-none rounded-2xl px-6 text-sm font-bold text-gray-700 focus:ring-2 focus:ring-aurea-sun/30 outline-none"
                                                        placeholder="ex: gemini-2.0-flash"
                                                    />
                                                </div>
                                            </div>

                                            <div className="space-y-6">
                                                <div>
                                                    <div className="flex justify-between items-center mb-3">
                                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Temperatura ({selectedAgent.config.temperature})</label>
                                                        <span className="text-[10px] font-bold text-aurea-sun">Criatividade vs Precisão</span>
                                                    </div>
                                                    <input
                                                        type="range"
                                                        min="0"
                                                        max="1"
                                                        step="0.05"
                                                        value={selectedAgent.config.temperature}
                                                        onChange={(e) => setSelectedAgent({ ...selectedAgent, config: { ...selectedAgent.config, temperature: parseFloat(e.target.value) } })}
                                                        className="w-full accent-aurea-sun h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer"
                                                    />
                                                </div>

                                                <div>
                                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 block">Limite de Resposta (Tokens)</label>
                                                    <input
                                                        type="number"
                                                        value={selectedAgent.config.max_tokens}
                                                        onChange={(e) => setSelectedAgent({ ...selectedAgent, config: { ...selectedAgent.config, max_tokens: parseInt(e.target.value) } })}
                                                        className="w-full h-14 bg-gray-50 border-none rounded-2xl px-6 text-sm font-bold text-gray-700 focus:ring-2 focus:ring-aurea-sun/30 outline-none"
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Fallback Config Section */}
                                        <div className="mt-4 p-6 bg-aurea-creme/50 rounded-3xl border border-dashed border-aurea-peach/30">
                                            <div className="flex items-center gap-3 mb-6">
                                                <Database className="w-5 h-5 text-gray-400" />
                                                <h4 className="text-xs font-black text-gray-600 uppercase tracking-wider">Redundância de Segurança (Fallback)</h4>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <div>
                                                    <label className="text-[9px] font-bold text-gray-400 uppercase mb-2 block">Provedor Alternativo</label>
                                                    <select
                                                        value={selectedAgent.config.fallback?.provider || 'google'}
                                                        onChange={(e) => setSelectedAgent({
                                                            ...selectedAgent,
                                                            config: {
                                                                ...selectedAgent.config,
                                                                fallback: {
                                                                    ...(selectedAgent.config.fallback || { model: 'gemini-1.5-flash' }),
                                                                    provider: e.target.value
                                                                }
                                                            }
                                                        })}
                                                        className="w-full h-11 bg-white border-none rounded-xl px-4 text-xs font-bold text-gray-600 outline-none shadow-sm"
                                                    >
                                                        <option value="google">Google AI Studio</option>
                                                        <option value="openai">OpenAI</option>
                                                    </select>
                                                </div>
                                                <div>
                                                    <label className="text-[9px] font-bold text-gray-400 uppercase mb-2 block">Modelo Alternativo</label>
                                                    <input
                                                        type="text"
                                                        value={selectedAgent.config.fallback?.model || ''}
                                                        onChange={(e) => setSelectedAgent({
                                                            ...selectedAgent,
                                                            config: {
                                                                ...selectedAgent.config,
                                                                fallback: {
                                                                    ...(selectedAgent.config.fallback || { provider: 'google' }),
                                                                    model: e.target.value
                                                                }
                                                            }
                                                        })}
                                                        className="w-full h-11 bg-white border-none rounded-xl px-4 text-xs font-bold text-gray-600 outline-none shadow-sm"
                                                        placeholder="ex: gemini-1.5-flash"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
                                        <div className="flex flex-col gap-4">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                                <ShieldCheck className="w-3 h-3" />
                                                Persona (Instruções de Sistema)
                                            </label>
                                            <textarea
                                                value={persona}
                                                onChange={(e) => setPersona(e.target.value)}
                                                className="w-full h-48 bg-gray-50 border-none rounded-22xl p-6 text-xs text-gray-700 font-mono leading-relaxed focus:ring-2 focus:ring-aurea-sun/30 outline-none resize-none scrollbar-thin scrollbar-thumb-gray-200"
                                                placeholder="Defina quem é este agente..."
                                            />
                                        </div>

                                        <div className="flex flex-col gap-4">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                                <Database className="w-3 h-3" />
                                                Conhecimento Base (TXT)
                                            </label>
                                            <textarea
                                                value={knowledge}
                                                onChange={(e) => setKnowledge(e.target.value)}
                                                className="w-full h-64 bg-gray-50 border-none rounded-22xl p-6 text-xs text-gray-700 font-mono leading-relaxed focus:ring-2 focus:ring-aurea-sun/30 outline-none resize-none scrollbar-thin scrollbar-thumb-gray-200"
                                                placeholder="Dados, fatos e contexto específico..."
                                            />
                                        </div>
                                    </div>
                                )}

                                <div className="flex items-center justify-between mt-4">
                                    <div className="text-[10px] text-gray-400 italic">
                                        &quot;A verdadeira magia acontece quando a vontade e a técnica se encontram.&quot;
                                    </div>
                                    <button className="text-rose-500 hover:text-rose-700 text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-all p-2 hover:bg-rose-50 rounded-lg">
                                        <Trash2 className="w-3.5 h-3.5" />
                                        Resetar Persona
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
}
