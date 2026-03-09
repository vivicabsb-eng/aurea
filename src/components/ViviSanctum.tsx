'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { User, ExternalLink, ShieldCheck, Heart, Zap, Star } from 'lucide-react';

const QUICK_LINKS = [
    { name: 'N8N', url: 'https://n8n.io', icon: Zap },
    { name: 'Notion', url: 'https://notion.so', icon: Star },
    { name: 'GitHub', url: 'https://github.com', icon: ExternalLink },
    { name: 'Miro', url: 'https://miro.com', icon: ShieldCheck },
];

export default function ViviSanctum() {
    return (
        <div className="flex flex-col h-full gap-4">
            <div className="flex items-center gap-4">
                <div className="relative">
                    <div className="w-14 h-14 rounded-full bg-aurea-sun p-0.5 shadow-lg shadow-yellow-200">
                        <div className="w-full h-full rounded-full bg-white flex items-center justify-center overflow-hidden border border-aurea-sun/30">
                            <User className="text-gray-800 w-7 h-7" />
                        </div>
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 border-2 border-white rounded-full flex items-center justify-center">
                        <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                    </div>
                </div>
                <div>
                    <h2 className="text-base font-black text-gray-800 leading-none">Vivi Solaris</h2>
                    <p className="text-[10px] text-aurea-sun font-bold uppercase tracking-widest mt-1.5 flex items-center gap-1">
                        <ShieldCheck className="w-2.5 h-2.5 text-aurea-sun" />
                        Em Alinhamento
                    </p>
                </div>
            </div>

            <div className="pt-2">
                <div className="flex justify-between items-end mb-2">
                    <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest">Aura Vital</p>
                    <div className="flex items-center gap-1">
                        <Star className="w-2.5 h-2.5 text-aurea-sun animate-spin-slow" />
                        <p className="text-[10px] text-aurea-sun font-black uppercase">Frequência Alta</p>
                    </div>
                </div>

                {/* Visual Aura Wave */}
                <div className="h-6 w-full bg-aurea-peach/20 rounded-xl overflow-hidden border border-aurea-sun/10 relative">
                    <motion.div
                        animate={{
                            x: [-20, 0, -20],
                            scaleY: [1, 1.2, 1]
                        }}
                        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                        className="absolute inset-0 bg-gradient-to-r from-aurea-sun/5 via-aurea-sun/20 to-aurea-sun/5"
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="flex gap-1">
                            {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                                <motion.div
                                    key={i}
                                    animate={{ height: [4, 12, 4] }}
                                    transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.1 }}
                                    className="w-1 bg-aurea-sun/40 rounded-full"
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <div className="pt-2">
                <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest mb-2">Nexus de Aurea</p>
                <div className="grid grid-cols-2 gap-2">
                    {QUICK_LINKS.map((link) => (
                        <a
                            key={link.name}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 p-2 bg-white/40 border border-aurea-peach/30 rounded-xl hover:bg-white hover:shadow-md hover:border-aurea-sun/30 transition-all group"
                        >
                            <div className="p-1.5 rounded-lg bg-aurea-peach/30 group-hover:bg-aurea-sun text-gray-500 group-hover:text-white transition-colors">
                                <link.icon className="w-3 h-3" />
                            </div>
                            <span className="text-[10px] font-bold text-gray-600 group-hover:text-gray-800 transition-colors">{link.name}</span>
                        </a>
                    ))}
                </div>
            </div>
            <div className="mt-auto pt-2 flex items-center justify-between border-t border-dashed border-aurea-peach/40">
                <div className="flex -space-x-1.5">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="w-5 h-5 rounded-full border border-white bg-aurea-creme flex items-center justify-center shadow-sm">
                            <Heart className="w-2 h-2 text-rose-300 fill-rose-300" />
                        </div>
                    ))}
                </div>
                <p className="text-[8px] text-aurea-sun font-bold uppercase tracking-tighter italic">Solaris Sync Active</p>
            </div>
        </div>
    );
}
