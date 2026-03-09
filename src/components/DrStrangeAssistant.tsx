/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState, useEffect, useRef } from 'react';
// import { useRouter } from 'next/navigation'; // Removed unused useRouter
import { motion, AnimatePresence } from 'framer-motion';
import { Sun, X, Send, Sparkles, Mic, Volume2, VolumeX, Paperclip } from 'lucide-react';
import { useChat } from '@ai-sdk/react';

interface DrStrangeAssistantProps {
    onOpenChat?: () => void;
}

export default function DrStrangeAssistant({ }: DrStrangeAssistantProps) {
    // const router = useRouter(); // Removed unused router
    const [isOpen, setIsOpen] = useState(false);
    const [isVoiceActive, setIsVoiceActive] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [attachedFile, setAttachedFile] = useState<File | null>(null);
    const [localInput, setLocalInput] = useState('');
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
    const scrollRef = useRef<HTMLDivElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        if (isOpen) {
            document.addEventListener("mousedown", handleClickOutside);
        }
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [isOpen]);

    const chat = (useChat as any)({
        api: '/api/agent/dr-estranho/chat',
        id: 'dr-strange-solar-popup',
        initialMessages: [
            { id: 'welcome', role: 'assistant', content: 'Vivi, os alinhamentos solares hoje sugerem clareza nos teus projetos. Como posso auxiliar tua jornada?' }
        ],
        onError: (err: any) => console.error('Dr. Strange Chat Error:', err),
        onResponse: (res: any) => console.log('Dr. Strange Response Status:', res.status),
        onFinish: (message: any) => {
            console.log('Dr. Strange message finished:', message.id);
            if (isVoiceActive) {
                const utterance = new SpeechSynthesisUtterance(message.content);
                utterance.lang = 'pt-BR';
                window.speechSynthesis.speak(utterance);
            }
        }
    });

    const { messages, status, append } = chat;

    useEffect(() => {
        console.log('Dr. Strange useChat keys:', Object.keys(chat));
    }, [chat]);

    const isLoading = status === 'streaming' || status === 'submitted';

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const startListening = () => {
        if (!('webkitSpeechRecognition' in window)) {
            alert('Seu navegador não suporta reconhecimento de voz.');
            return;
        }

        const recognition = new (window as any).webkitSpeechRecognition();
        recognition.lang = 'pt-BR';
        recognition.continuous = false;
        recognition.interimResults = false;

        recognition.onstart = () => setIsListening(true);
        recognition.onend = () => setIsListening(false);
        recognition.onresult = (event: any) => {
            const transcript = event.results[0][0].transcript;
            setLocalInput(transcript);
        };

        recognition.start();
    };

    const toggleVoice = () => {
        setIsVoiceActive(!isVoiceActive);
        if (isVoiceActive) window.speechSynthesis.cancel();
    };

    const handleSend = (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        console.log('Dr. Strange handleSend triggered. Input:', localInput);

        if (!localInput.trim() || status === 'streaming') return;

        try {
            if (typeof append === 'function') {
                append({ role: 'user', content: localInput }, {
                    experimental_attachments: attachedFile ? [attachedFile] : undefined
                } as any);
            } else {
                console.error('No append found');
            }
            setLocalInput('');
            setAttachedFile(null);
        } catch (err) {
            console.error('Dr. Strange Send Error:', err);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files?.[0]) {
            setAttachedFile(e.target.files[0]);
        }
    };

    return (
        <div ref={containerRef} className="relative z-[100] flex flex-col items-end gap-4">
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8, y: -20, transformOrigin: 'top right' }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.8, y: -20 }}
                        className="glass-card p-6 rounded-[2.5rem] w-80 mb-2 shadow-2xl border border-aurea-peach/30 backdrop-blur-xl relative overflow-hidden bg-white/80 flex flex-col max-h-[500px] z-[120]"
                    >
                        {/* Background Glow */}
                        <div className="absolute -top-10 -right-10 w-32 h-32 bg-aurea-sun/10 rounded-full blur-3xl pointer-events-none" />

                        <div className="flex justify-between items-start mb-4 shrink-0">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-aurea-sun/10 flex items-center justify-center border border-aurea-sun/30">
                                    <Sun className="text-aurea-sun w-5 h-5 animate-spin-slow" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-black text-gray-800 tracking-tight">Dr. Strange</h3>
                                    <p className="text-[10px] text-aurea-sun font-bold uppercase tracking-wider">Sabedoria Solar</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="p-1 hover:bg-aurea-sun/5 rounded-full transition-colors"
                            >
                                <X className="w-4 h-4 text-gray-300" />
                            </button>
                        </div>

                        {/* Messages Area */}
                        <div
                            ref={scrollRef}
                            className="flex-1 overflow-y-auto space-y-3 mb-4 pr-2 scrollbar-none min-h-[150px]"
                        >
                            {messages.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center text-center py-10 opacity-60">
                                    <div className="w-12 h-12 rounded-full border border-dashed border-aurea-sun/30 flex items-center justify-center mb-3 animate-spin-slow">
                                        <Sparkles className="w-5 h-5 text-aurea-sun/40" />
                                    </div>
                                    <h4 className="text-[10px] font-black text-gray-800 uppercase tracking-[0.2em]">Sincronia Solar</h4>
                                    <p className="text-[9px] text-aurea-sun font-bold italic mt-1 uppercase tracking-widest leading-relaxed px-4">
                                        &quot;Onde a luz toca, nada permanece oculto.&quot;
                                    </p>
                                </div>
                            ) : (
                                messages.map((m: any) => (
                                    <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`max-w-[90%] p-3 rounded-2xl text-[11px] leading-relaxed shadow-sm ${m.role === 'user'
                                            ? 'bg-aurea-sun text-white rounded-tr-none'
                                            : 'bg-white text-gray-700 font-medium'
                                            }`}>
                                            {extractMessageContent(m)}
                                        </div>
                                    </div>
                                ))
                            )}
                            {isLoading && (
                                <div className="flex justify-start">
                                    <div className="bg-white/30 p-2 rounded-full border border-aurea-peach/10">
                                        <Sparkles className="w-3 h-3 text-aurea-sun animate-pulse" />
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Input Area */}
                        <div className="flex flex-col gap-2 shrink-0 relative z-[110]">
                            {attachedFile && (
                                <div className="flex items-center gap-2 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[9px] font-black uppercase tracking-tight truncate border border-emerald-100">
                                    <Paperclip className="w-3 h-3" />
                                    {attachedFile.name}
                                    <button onClick={() => setAttachedFile(null)} className="ml-auto hover:bg-emerald-100 rounded-full p-0.5">
                                        <X className="w-2 h-2" />
                                    </button>
                                </div>
                            )}

                            <form
                                onSubmit={handleSend}
                                className="flex items-center gap-2 p-1 bg-white rounded-full border border-gray-100 focus-within:border-aurea-sun transition-all shadow-md"
                            >
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    className="hidden"
                                    onChange={handleFileChange}
                                />
                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="w-8 h-8 rounded-full flex items-center justify-center bg-gray-50 text-gray-400 hover:text-aurea-sun"
                                >
                                    <Paperclip className="w-3.5 h-3.5" />
                                </button>

                                <button
                                    type="button"
                                    onClick={startListening}
                                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${isListening ? 'bg-rose-500 text-white animate-pulse' : 'bg-gray-50 text-gray-400 hover:text-aurea-sun'}`}
                                >
                                    <Mic className="w-3.5 h-3.5" />
                                </button>

                                <input
                                    value={localInput}
                                    onChange={(e) => setLocalInput(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' && !e.shiftKey) {
                                            e.preventDefault();
                                            handleSend();
                                        }
                                    }}
                                    placeholder="Consultar..."
                                    className="flex-1 bg-transparent border-none outline-none px-1 text-[11px] text-gray-700 placeholder-gray-400 font-bold tracking-tight uppercase"
                                />

                                <button
                                    type="submit"
                                    disabled={isLoading || !localInput.trim()}
                                    className={`w-8 h-8 rounded-full flex items-center justify-center shadow-lg transition-all ${isLoading || !localInput.trim()
                                        ? 'bg-gray-100 text-gray-300 transform-none'
                                        : 'bg-aurea-sun text-white hover:scale-110 active:scale-95 cursor-pointer'}`}
                                >
                                    <Send className="w-3.5 h-3.5" />
                                </button>
                            </form>

                            <div className="flex justify-center">
                                <button
                                    onClick={toggleVoice}
                                    className={`flex items-center gap-2 px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest transition-all ${isVoiceActive ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-gray-50 text-gray-400 border border-transparent'}`}
                                >
                                    {isVoiceActive ? <Volume2 className="w-3 h-3" /> : <VolumeX className="w-3 h-3" />}
                                    Voz: {isVoiceActive ? 'ON' : 'OFF'}
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <motion.button
                onClick={() => setIsOpen(!isOpen)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="relative group"
            >
                <div className="absolute -inset-4 bg-aurea-sun/20 rounded-full opacity-0 group-hover:opacity-100 transition-opacity blur-md animate-pulse" />
                <div className="relative w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-2xl border-2 border-aurea-sun/10 group-hover:border-aurea-sun/50 transition-colors">
                    <div className="absolute inset-0 rounded-full border border-dashed border-aurea-sun/20 animate-spin-slow" />
                    <Sun className="text-aurea-sun w-8 h-8 group-hover:scale-110 transition-transform" />
                </div>
            </motion.button>
        </div>
    );
}
