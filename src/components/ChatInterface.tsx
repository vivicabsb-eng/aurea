'use client';

import { useChat } from '@ai-sdk/react';
import { Send, User, Bot, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import React, { useEffect, useRef, useState } from 'react';

interface ChatInterfaceProps {
    agentId: string;
    agentColor: string;
}

export default function ChatInterface({ agentId, agentColor }: ChatInterfaceProps) {
    const [localInput, setLocalInput] = useState('');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { messages, append, status } = (useChat as any)({
        api: `/api/agent/${agentId}/chat`,
    });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const extractMessageContent = (m: any) => {
        if (typeof m.content === 'string' && m.content) return m.content;
        if (Array.isArray(m.parts)) {
            return m.parts
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                .filter((p: any) => p.type === 'text')
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                .map((p: any) => p.text || '')
                .join('');
        }
        return '';
    };

    const isLoading = status === 'streaming' || status === 'submitted';
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!localInput.trim() || isLoading) return;
        append({ role: 'user', content: localInput });
        setLocalInput('');
    };

    return (
        <div className="flex flex-col h-full">
            <div className="flex-1 overflow-y-auto space-y-6 p-4 scrollbar-thin scrollbar-thumb-aurea-peach scrollbar-track-transparent">
                <AnimatePresence>
                    {messages.length === 0 && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex flex-col items-center justify-center h-full text-center space-y-4"
                        >
                            <div className={`p-6 rounded-full bg-gradient-to-br ${agentColor} shadow-inner opacity-60`}>
                                <Sparkles className="w-12 h-12 text-gray-500" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-gray-700">O Oráculo aguarda...</h3>
                                <p className="text-xs text-aurea-sun/60 font-medium italic mt-1">
                                    Sincronizado com o vácuo quântico &quot;Pronto para processar&quot;
                                </p>
                                <p className="text-sm text-gray-500 max-w-sm mx-auto">
                                    Pergunte qualquer coisa sobre sua rotina, o cosmos ou peça uma auditoria.
                                </p>
                            </div>
                        </motion.div>
                    )}

                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    {messages.map((m: any) => {
                        const text = extractMessageContent(m);

                        return (
                            <motion.div
                                initial={{ opacity: 0, x: m.role === 'user' ? 20 : -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                key={m.id}
                                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                            >
                                <div className={`max-w-[85%] flex gap-3 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shadow-sm overflow-hidden shrink-0 ${m.role === 'user' ? 'bg-gray-200' : `bg-gradient-to-br ${agentColor}`
                                        }`}>
                                        {m.role === 'user' ? <User className="w-4 h-4 text-gray-600" /> : <Bot className="w-4 h-4 text-gray-700" />}
                                    </div>

                                    <div className="flex flex-col gap-2">
                                        {text && (
                                            <div className={`px-5 py-3 rounded-2xl text-sm leading-relaxed shadow-md backdrop-blur-md ${m.role === 'user'
                                                ? 'bg-gradient-to-br from-arcane-gold to-[#D4AF37] text-white rounded-tr-none'
                                                : 'bg-white/90 text-arcane-ink rounded-tl-none border border-arcane-gold/10'
                                                }`}>
                                                {text}
                                            </div>
                                        )}

                                        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                                        {m.parts?.map((part: any, index: number) => {
                                            if (part.type === 'tool-invocation' || part.type === 'tool-call') {
                                                const call = part.toolInvocation || part;
                                                return (
                                                    <div key={index} className="flex flex-col gap-1 px-4 py-2 bg-gray-50/50 border border-arcane-gold/5 rounded-xl text-[10px] italic text-gray-500 font-medium">
                                                        <div className="flex items-center gap-2">
                                                            <div className="w-1.5 h-1.5 rounded-full bg-arcane-gold animate-pulse" />
                                                            <span>Iniciando ferramenta: <strong className="text-arcane-gold">{call.toolName}</strong></span>
                                                        </div>
                                                        {call.state === 'result' && (
                                                            <div className="pl-3 mt-1 border-l border-arcane-gold/10 text-gray-400 truncate max-w-xs">
                                                                Resultado: {typeof call.result === 'string' ? call.result : JSON.stringify(call.result)}
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            }
                                            return null;
                                        })}
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}

                    {isLoading && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex justify-start"
                        >
                            <div className="flex gap-3 items-center">
                                <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${agentColor} flex items-center justify-center animate-pulse`}>
                                    <Bot className="w-4 h-4 text-white" />
                                </div>
                                <div className="bg-white/40 px-4 py-2 rounded-2xl border border-white/50">
                                    <div className="flex gap-1">
                                        {[1, 2, 3].map(i => (
                                            <motion.div
                                                key={i}
                                                animate={{ scale: [1, 1.5, 1], opacity: [0.4, 1, 0.4] }}
                                                transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }}
                                                className="w-1.5 h-1.5 bg-arcane-gold rounded-full"
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
                <div ref={messagesEndRef} />
            </div>

            <form
                onSubmit={handleSubmit}
                className="mt-6 flex items-center gap-2 p-2 bg-white/40 backdrop-blur-xl rounded-2xl border border-arcane-gold/20 shadow-2xl focus-within:border-arcane-gold/50 transition-all"
            >
                <input
                    value={localInput}
                    onChange={(e) => setLocalInput(e.target.value)}
                    placeholder={`Canalizar mensagem para ${agentId}...`}
                    className="flex-1 bg-transparent border-none outline-none px-4 py-3 text-sm text-arcane-ink placeholder-arcane-ink/40 font-bold"
                />
                <button
                    type="submit"
                    disabled={isLoading || !localInput.trim()}
                    className={`p-3.5 rounded-xl transition-all ${isLoading || !localInput.trim()
                        ? 'bg-arcane-highlight/20 text-arcane-ink/20'
                        : 'bg-arcane-gold text-arcane-parchment shadow-lg shadow-arcane-gold/20 hover:scale-105 active:scale-95'
                        }`}
                >
                    <Send className="w-5 h-5" />
                </button>
            </form>
        </div>
    );
}
