/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import { useChat } from '@ai-sdk/react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Send, User, Bot, Sparkles, ChevronDown,
    Moon, Zap, Baby, DollarSign, Briefcase, Sun,
    Mic, Volume2, VolumeX, Paperclip, X, Clock, Plus, Trash2
} from 'lucide-react';

const AGENTS = [
    { id: 'conclave', name: 'Conclave', icon: Sparkles, color: 'from-gold-100 to-yellow-300', textColor: 'text-amber-700' },
    { id: 'aurea', name: 'Aurea', icon: Sun, color: 'from-amber-100 to-yellow-300', textColor: 'text-amber-700' },
    { id: 'stark', name: 'Stark', icon: Zap, color: 'from-cyan-100 to-blue-200', textColor: 'text-blue-700' },
    { id: 'molly', name: 'Molly', icon: Baby, color: 'from-pink-100 to-rose-200', textColor: 'text-rose-700' },
    { id: 'uncle-duck', name: 'Uncle Duck', icon: DollarSign, color: 'from-emerald-100 to-green-200', textColor: 'text-green-700' },
    { id: 'alfred', name: 'Alfred', icon: Briefcase, color: 'from-purple-100 to-violet-200', textColor: 'text-purple-700' },
    { id: 'dr-estranho', name: 'Dr. Estranho', icon: Moon, color: 'from-indigo-100 to-purple-200', textColor: 'text-indigo-700' },
];

function ChatContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const initialAgentId = searchParams.get('agent');

    const [selectedAgent, setSelectedAgent] = useState(() => {
        if (initialAgentId) {
            return AGENTS.find(a => a.id === initialAgentId) || AGENTS[0];
        }
        return AGENTS[0];
    });

    useEffect(() => {
        if (initialAgentId) {
            const agent = AGENTS.find(a => a.id === initialAgentId);
            if (agent) setSelectedAgent(agent);
        }
    }, [initialAgentId]);

    const changeAgent = (agent: any) => {
        setSelectedAgent(agent);
        // Update URL without full refresh to stay in sync
        const params = new URLSearchParams(searchParams.toString());
        params.set('agent', agent.id);
        router.replace(`/conclave?${params.toString()}`);
    };

    const [isVoiceActive, setIsVoiceActive] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [attachedFile, setAttachedFile] = useState<File | null>(null);
    const [localInput, setLocalInput] = useState('');

    // Session State
    const [sessions, setSessions] = useState<any[]>([]);
    const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
    const [isHistoryOpen, setIsHistoryOpen] = useState(true);

    const fileInputRef = useRef<HTMLInputElement>(null);

    const extractMessageContent = (m: any) => {
        if (typeof m.content === 'string' && m.content) return m.content;
        if (Array.isArray(m.parts)) {
            return m.parts
                .filter((p: any) => p.type === 'text')
                .map((p: any) => p.text || '')
                .join('');
        }
        return '';
    };

    const chat = (useChat as any)({
        api: selectedAgent.id === 'conclave' ? '/api/chat' : `/api/agent/${selectedAgent.id}/chat`,
        id: currentSessionId || `conclave-${selectedAgent.id}-new`,
        headers: currentSessionId ? { 'x-session-id': currentSessionId } : {},
        initialMessages: [],
        onError: (err: Error) => console.error('Conclave Chat Error:', err),
        onFinish: (message: any) => {
            if (isVoiceActive) {
                const utterance = new SpeechSynthesisUtterance(message.content);
                utterance.lang = 'pt-BR';
                window.speechSynthesis.speak(utterance);
            }
            setTimeout(loadSessions, 1000);
        }
    });

    const { messages, status, setMessages, append, reload, stop } = chat;

    const isLoading = status === 'streaming' || status === 'submitted';
    const messagesEndRef = React.useRef<HTMLDivElement>(null);

    useEffect(() => {
        loadSessions();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedAgent]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const loadSessions = async () => {
        try {
            const res = await fetch(`/api/sessions?agentId=${selectedAgent.id}`);
            const data = await res.json();
            setSessions(data);
        } catch (e) { console.error('Error loading sessions:', e); }
    };

    const selectSession = async (sid: string) => {
        setCurrentSessionId(sid);
        const res = await fetch(`/api/sessions/${sid}`);
        const data = await res.json();
        if (data.messages) {
            setMessages(data.messages.map((m: any, idx: number) => ({
                id: `${sid}-${idx}`,
                role: m.role,
                content: m.content
            })));
        }
    };

    const createNewChat = () => {
        setCurrentSessionId(null);
        setMessages([]);
    };

    const deleteSess = async (e: React.MouseEvent, sid: string) => {
        e.stopPropagation();
        if (!confirm('Deletar esta conversa permanentemente?')) return;
        await fetch(`/api/sessions/${sid}`, { method: 'DELETE' });
        if (currentSessionId === sid) createNewChat();
        loadSessions();
    };

    const startListening = () => {
        if (!('webkitSpeechRecognition' in window)) return;
        const recognition = new (window as any).webkitSpeechRecognition();
        recognition.lang = 'pt-BR';
        recognition.onstart = () => setIsListening(true);
        recognition.onend = () => setIsListening(false);
        recognition.onresult = (e: any) => setLocalInput(e.results[0][0].transcript);
        recognition.start();
    };

    const toggleVoice = () => {
        setIsVoiceActive(!isVoiceActive);
        if (isVoiceActive) window.speechSynthesis.cancel();
    };

    const handleSend = (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (!localInput.trim() || status === 'streaming') return;

        try {
            append({ role: 'user', content: localInput }, {
                experimental_attachments: attachedFile ? [attachedFile] : undefined
            } as any);
            setLocalInput('');
            setAttachedFile(null);
        } catch (err) {
            console.error('Send Error:', err);
        }
    };

    return (
        <div className="flex h-full w-full relative font-sans z-10 overflow-hidden bg-[#FDFCFB] rounded-[2.5rem] border border-white/50 shadow-2xl">

            {/* BARRA LATERAL DE AGENTES (SLIM) */}
            <div className="w-[72px] h-full bg-[#F5F2EF]/50 border-r border-[#E5E0DA] flex flex-col items-center py-6 gap-4 shrink-0">
                <div className="mb-4">
                    <div className="w-10 h-10 bg-aurea-sun rounded-2xl flex items-center justify-center shadow-lg shadow-yellow-200">
                        <Sun className="text-white w-5 h-5 animate-spin-slow" />
                    </div>
                </div>
                {AGENTS.map((agent) => (
                    <button
                        key={agent.id}
                        onClick={() => changeAgent(agent)}
                        className={`group relative p-3 rounded-2xl transition-all duration-300 ${selectedAgent.id === agent.id
                            ? `bg-white shadow-lg border border-white ${agent.textColor}`
                            : 'hover:bg-white/60 text-gray-400'
                            }`}
                        title={agent.name}
                    >
                        <agent.icon className="w-5 h-5" />
                        {selectedAgent.id === agent.id && (
                            <motion.div
                                layoutId="active-agent-glow"
                                className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${agent.color} opacity-20 blur-sm -z-10`}
                                transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                            />
                        )}
                        {/* Indicador de Seleção */}
                        {selectedAgent.id === agent.id && (
                            <div className="absolute left-[-4px] top-1/2 -translate-y-1/2 w-1 h-6 bg-aurea-sun rounded-r-full shadow-[0_0_10px_rgba(251,191,36,0.5)]" />
                        )}
                    </button>
                ))}
            </div>

            {/* BARRA DE HISTÓRICO (FREQUÊNCIAS) */}
            <AnimatePresence initial={false}>
                {isHistoryOpen && (
                    <motion.div
                        initial={{ width: 0, opacity: 0 }}
                        animate={{ width: 260, opacity: 1 }}
                        exit={{ width: 0, opacity: 0 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className="h-full border-r border-[#E5E0DA] bg-[#F5F2EF]/30 flex flex-col shrink-0 overflow-hidden"
                    >
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Conversas</h3>
                                <button
                                    onClick={createNewChat}
                                    className="p-1.5 rounded-lg bg-white border border-[#E5E0DA] text-gray-400 hover:text-aurea-sun hover:border-aurea-sun transition-all"
                                >
                                    <Plus className="w-3.5 h-3.5" />
                                </button>
                            </div>

                            <div className="space-y-1">
                                {sessions.length === 0 ? (
                                    <div className="py-8 text-center">
                                        <p className="text-[10px] font-bold text-gray-300 uppercase tracking-widest italic leading-relaxed">Nenhum rastro astral encontrado</p>
                                    </div>
                                ) : (
                                    sessions.map((s) => (
                                        <div
                                            key={s.id}
                                            onClick={() => selectSession(s.id)}
                                            className={`group relative p-3.5 rounded-xl cursor-pointer transition-all ${currentSessionId === s.id
                                                ? 'bg-white shadow-sm border border-[#E5E0DA] text-gray-800'
                                                : 'text-gray-500 hover:bg-white/40'
                                                }`}
                                        >
                                            <p className="text-[11px] font-bold line-clamp-1 pr-4">{s.title}</p>
                                            <div className="flex items-center justify-between mt-1">
                                                <span className="text-[8px] text-gray-400 font-medium">
                                                    {new Date(s.lastUpdate).toLocaleDateString('pt-BR')}
                                                </span>
                                                <button
                                                    onClick={(e) => deleteSess(e, s.id)}
                                                    className="opacity-0 group-hover:opacity-100 p-1 hover:text-rose-500 transition-all"
                                                >
                                                    <Trash2 className="w-3 h-3" />
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ÁREA PRINCIPAL */}
            <div className="flex-1 flex flex-col min-w-0 bg-white">
                {/* Header Superior - Clean */}
                <header className="h-[72px] border-b border-[#F5F2EF] flex items-center justify-between px-8 bg-white/80 backdrop-blur-sm z-20">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setIsHistoryOpen(!isHistoryOpen)}
                            className={`p-2 rounded-lg transition-all ${isHistoryOpen ? 'text-aurea-sun' : 'text-gray-400 hover:text-gray-600'}`}
                        >
                            <Clock className="w-5 h-5" />
                        </button>
                        <div>
                            <h2 className="text-sm font-black text-gray-800 uppercase tracking-tight flex items-center gap-2">
                                {selectedAgent.name}
                                <span className={`w-1.5 h-1.5 rounded-full ${status === 'ready' ? 'bg-emerald-400' : 'bg-amber-400 animate-pulse'}`} />
                            </h2>
                            <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">Canal Sincronizado</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={async () => {
                                try {
                                    await fetch('/api/agents/ingest', { method: 'POST' });
                                    alert('Memória Atualizada.');
                                } catch { alert('Erro.'); }
                            }}
                            className="p-2 text-gray-400 hover:text-aurea-sun transition-all"
                            title="Ingerir Conhecimento"
                        >
                            <Sparkles className="w-4 h-4" />
                        </button>
                    </div>
                </header>

                {/* Fluxo de Mensagens */}
                <div className="flex-1 overflow-y-auto px-8 py-10 space-y-8 scrollbar-none scroll-smooth">
                    <AnimatePresence initial={false}>
                        {messages.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto">
                                <selectedAgent.icon className="w-16 h-16 text-aurea-sun/20 mb-6 drop-shadow-2xl" />
                                <h3 className="text-xl font-black text-gray-800 uppercase tracking-widest">Portal Solaris</h3>
                                <p className="text-xs text-gray-400 mt-4 leading-relaxed font-medium uppercase tracking-[0.1em]">
                                    Mensagem para {selectedAgent.name.split(' ')[0]}.<br />
                                    O ecossistema aguarda suas diretrizes.
                                </p>
                            </div>
                        ) : (
                            messages.map((m: any) => (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    key={m.id}
                                    className={`flex w-full ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div className={`flex gap-4 max-w-[85%] ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
                                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center border shrink-0 transition-transform hover:scale-105 ${m.role === 'user' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100 shadow-sm'}`}>
                                            {m.role === 'user' ? (
                                                <User className="w-4 h-4 text-white" />
                                            ) : (
                                                (() => {
                                                    const AgentIcon = AGENTS.find(a => a.id === m.agentId)?.icon || selectedAgent.icon;
                                                    return <AgentIcon className="w-4 h-4 text-aurea-sun" />;
                                                })()
                                            )}
                                        </div>
                                        <div className="flex flex-col gap-1.5">
                                            <div className={`px-5 py-3.5 rounded-2xl text-[13px] leading-relaxed font-medium ${m.role === 'user'
                                                ? 'bg-aurea-sun text-white rounded-tr-none shadow-lg shadow-aurea-sun/10'
                                                : 'bg-[#F9F7F5] text-gray-700 rounded-tl-none border border-[#E5E0DA]'
                                                }`}>
                                                {extractMessageContent(m)}
                                            </div>
                                            {m.agentId && m.agentId !== selectedAgent.id && (
                                                <span className="text-[8px] font-black text-gray-300 uppercase tracking-widest px-1">Transmitido por: {m.agentId}</span>
                                            )}
                                        </div>
                                    </div>
                                </motion.div>
                            ))
                        )}
                        {isLoading && (
                            <div className="flex justify-start">
                                <div className="flex gap-1.5 bg-[#F9F7F5] px-4 py-3 rounded-2xl border border-[#E5E0DA]">
                                    {[1, 2, 3].map(i => (
                                        <motion.div
                                            key={i}
                                            animate={{ opacity: [0.3, 1, 0.3], scale: [1, 1.2, 1] }}
                                            transition={{ repeat: Infinity, duration: 1.2, delay: i * 0.2 }}
                                            className="w-1 h-1 bg-aurea-sun rounded-full"
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </AnimatePresence>
                    <div ref={messagesEndRef} />
                </div>

                {/* ÁREA DE INPUT (ANTIGRAVITY STYLE) */}
                <div className="p-8 pt-0">
                    <div className="bg-white border border-[#E5E0DA] rounded-[2rem] shadow-xl focus-within:ring-[6px] focus-within:ring-aurea-sun/5 focus-within:border-aurea-sun/30 transition-all p-3 flex flex-col gap-2">
                        {/* Indicadores de Status / Pill de Arquivo */}
                        {attachedFile && (
                            <div className="flex px-3 py-2 bg-emerald-50 text-emerald-700 rounded-xl items-center gap-2 border border-emerald-100 self-start">
                                <Paperclip className="w-3 h-3" />
                                <span className="text-[9px] font-black uppercase tracking-tight truncate max-w-[200px]">{attachedFile.name}</span>
                                <button onClick={() => setAttachedFile(null)} className="hover:bg-emerald-200/50 rounded-full p-0.5"><X className="w-3 h-3" /></button>
                            </div>
                        )}

                        <div className="flex items-center gap-2">
                            <input
                                value={localInput}
                                onChange={(e) => setLocalInput(e.target.value)}
                                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                                placeholder="Mentalize sua mensagem..."
                                className="flex-1 bg-transparent border-none outline-none px-4 py-3 text-sm text-gray-700 font-bold placeholder-gray-400"
                            />

                            <div className="flex items-center gap-1.5 pr-2">
                                {/* Botões de Ação estilo Antigravity */}
                                <div className="flex items-center gap-1 bg-[#F9F7F5] border border-[#E5E0DA] p-1 rounded-xl">
                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-aurea-sun hover:bg-white transition-all"
                                    >
                                        <Paperclip className="w-4 h-4" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={startListening}
                                        className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${isListening ? 'bg-rose-500 text-white' : 'text-gray-400 hover:text-aurea-sun hover:bg-white'}`}
                                    >
                                        <Mic className="w-4 h-4" />
                                    </button>
                                </div>

                                <button
                                    type="submit"
                                    onClick={handleSend}
                                    disabled={isLoading || !localInput.trim()}
                                    className={`w-10 h-10 rounded-xl transition-all flex items-center justify-center ${isLoading || !localInput.trim()
                                        ? 'bg-gray-100 text-gray-300'
                                        : 'bg-aurea-sun text-white shadow-lg shadow-aurea-sun/20 hover:scale-105 active:scale-95'
                                        }`}
                                >
                                    <Send className="w-4 h-4" />
                                </button>
                                {isLoading && (
                                    <button
                                        type="button"
                                        onClick={stop}
                                        className="w-10 h-10 rounded-xl bg-gray-800 text-white flex items-center justify-center hover:bg-black transition-all"
                                    >
                                        <div className="w-3 h-3 bg-white rounded-sm" />
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Pills de Configuração Inferiores (Antigravity Look) */}
                        <div className="flex items-center gap-2 px-1">
                            {/* Seletor de Agente Compacto */}
                            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#F9F7F5] border border-[#E5E0DA] rounded-lg">
                                <selectedAgent.icon className="w-3 h-3 text-aurea-sun" />
                                <span className="text-[9px] font-black text-gray-800 uppercase tracking-widest">{selectedAgent.name}</span>
                            </div>

                            {/* Pill de Voz */}
                            <button
                                onClick={toggleVoice}
                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-all text-[9px] font-black uppercase tracking-widest ${isVoiceActive ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-[#F9F7F5] text-gray-400 border-[#E5E0DA]'}`}
                            >
                                {isVoiceActive ? <Volume2 className="w-3 h-3" /> : <VolumeX className="w-3 h-3" />}
                                Voz {isVoiceActive ? 'On' : 'Off'}
                            </button>

                            <div className="flex-1" />

                            <span className="text-[8px] text-gray-300 font-bold uppercase tracking-widest italic pr-2">Solaris 2.0 Alpha</span>
                        </div>
                    </div>
                </div>
            </div>
            <input type="file" ref={fileInputRef} onChange={(e) => e.target.files?.[0] && setAttachedFile(e.target.files[0])} className="hidden" />
        </div>
    );
}

export default function ConclaveChat() {
    return (
        <Suspense fallback={<div className="h-full w-full flex items-center justify-center bg-white"><div className="w-8 h-8 border-4 border-aurea-sun border-t-transparent rounded-full animate-spin"></div></div>}>
            <ChatContent />
        </Suspense>
    );
}
