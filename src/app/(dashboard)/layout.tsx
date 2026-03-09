'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Sun, Zap, DollarSign, Layout, Bell, Settings, PenTool, User } from 'lucide-react'; // Removed unused Moon, Baby, Briefcase
import DrStrangeAssistant from '@/components/DrStrangeAssistant';
import Link from 'next/link';

const navItems = [
    { id: 'dashboard', name: 'Dashboard', href: '/', Icon: Layout, color: 'from-amber-50 to-orange-100', desc: 'Sincronia Geral' },
    { id: 'astrology', name: 'Astrologia', href: '/astrology', Icon: Sun, color: 'from-blue-50 to-indigo-100', desc: 'Clima Astral & Destino' },
    { id: 'finance', name: 'Finanças', href: '/finance', Icon: DollarSign, color: 'from-emerald-50 to-green-100', desc: 'Tesouro Solaris & Metas' },
    { id: 'dev', name: 'Sistemas', href: '/dev', Icon: Zap, color: 'from-cyan-50 to-blue-100', desc: 'Status de Projetos & IA' },
    { id: 'conclave', name: 'Conclave', href: '/conclave', Icon: User, color: 'from-purple-50 to-violet-100', desc: 'Chat Unificado com Especialistas' },
    { id: 'board', name: 'Board', href: '/board', Icon: PenTool, color: 'from-orange-50 to-amber-100', desc: 'Canvas Criativo' },
    { id: 'settings', name: 'Configurações', href: '/settings', Icon: Settings, color: 'from-gray-50 to-slate-100', desc: 'Gerenciar Especialistas' },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const pathname = usePathname();
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setIsMounted(true);
        const auth = localStorage.getItem('aurea_auth');
        if (auth !== 'true') router.replace('/login');
    }, [router]);

    if (!isMounted) return null;

    // Determine active nav item from pathname
    const activeItem = navItems.find(item => {
        if (item.href === '/' && pathname === '/') return true;
        if (item.href !== '/' && pathname.startsWith(item.href)) return true;
        return false;
    }) || navItems[0];

    return (
        <div className="h-screen w-full flex bg-aurea-creme overflow-hidden relative">
            {/* Background Solar Mandala */}
            <div className="absolute top-[-200px] left-[-200px] w-[800px] h-[800px] opacity-10 pointer-events-none z-0">
                <div className="w-full h-full border-[1.5px] border-aurea-sun rounded-full mandala-rotate opacity-30 flex items-center justify-center">
                    <div className="w-[80%] h-[80%] border-[1px] border-aurea-sun rounded-full opacity-50 flex items-center justify-center">
                        <div className="w-[60%] h-[60%] border-[2px] border-aurea-sun rounded-full opacity-70 solar-pulse" />
                    </div>
                </div>
            </div>

            {/* Sidebar */}
            <aside className="w-64 shrink-0 flex flex-col h-full border-r border-aurea-peach/30 glass-card bg-white/60 backdrop-blur-xl z-20">
                <div className="p-6 pb-2">
                    <Link href="/" className="flex flex-col items-center gap-2 group">
                        <div className="w-14 h-14 rounded-full bg-aurea-sun flex items-center justify-center p-1 relative shadow-xl shadow-yellow-200 group-hover:scale-105 transition-all">
                            <Sun className="text-white w-7 h-7" />
                        </div>
                        <div className="text-center">
                            <h1 className="text-base font-black text-gray-800 tracking-tight">Vivi Solaris</h1>
                            <p className="text-[9px] text-aurea-sun font-bold uppercase tracking-widest">Aurea System</p>
                        </div>
                    </Link>
                </div>

                <nav className="flex-1 px-3 py-4 space-y-0.5">
                    {navItems.map((item) => {
                        const isActive = activeItem.id === item.id;
                        return (
                            <Link
                                key={item.id}
                                href={item.href}
                                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl transition-all duration-300 relative group
                                    ${isActive
                                        ? 'bg-white shadow-md text-gray-800 border border-white/50 scale-[1.01]'
                                        : 'text-gray-500 hover:bg-white/40 hover:text-gray-800'
                                    }`}
                            >
                                {isActive && (
                                    <span className="absolute left-1 top-1/2 -translate-y-1/2 w-1.5 h-6 bg-aurea-sun rounded-full shadow-lg shadow-yellow-200"></span>
                                )}
                                <item.Icon className={`w-3.5 h-3.5 transition-colors ${isActive ? 'text-aurea-sun' : 'group-hover:text-aurea-sun'}`} />
                                <span className="text-[10px] font-black uppercase tracking-widest">{item.name}</span>
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-6 border-t border-aurea-peach/20 mt-auto flex items-center justify-between">
                    <button className="p-2.5 bg-white/50 rounded-xl border border-white hover:bg-white transition-all shadow-sm">
                        <Bell className="w-4 h-4 text-gray-500" />
                    </button>
                    <button className="p-2.5 bg-white/50 rounded-xl border border-white hover:bg-white transition-all shadow-sm">
                        <Settings className="w-4 h-4 text-gray-500" />
                    </button>
                    <Link href="/profile" className="w-10 h-10 rounded-full bg-aurea-peach/30 border border-white flex items-center justify-center p-1 overflow-hidden shadow-inner hover:bg-aurea-sun/20 transition-colors">
                        <div className="w-full h-full rounded-full bg-white flex items-center justify-center hover:bg-gray-50 transition-colors">
                            <User className="w-5 h-5 text-aurea-sun" />
                        </div>
                    </Link>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 h-full flex flex-col relative overflow-hidden z-10 min-h-0">
                {/* Noise texture for depth */}
                <div className="absolute inset-0 noise-overlay pointer-events-none opacity-[0.03]" />

                <header className="h-16 shrink-0 flex items-center justify-between px-6 border-b border-aurea-peach/20 bg-white/40 backdrop-blur-md z-20">
                    <div className="flex flex-col">
                        <h2 className="text-[11px] font-black text-gray-800 uppercase tracking-[0.2em] flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-aurea-sun shadow-sm" />
                            {activeItem.name}
                        </h2>
                        <p className="text-[8px] text-gray-400 font-bold uppercase tracking-wider ml-3.5">{activeItem.desc}</p>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="hidden md:flex items-center gap-2 px-4 py-2 rounded-full bg-white/60 border border-white/80 text-[10px] font-bold text-aurea-sun shadow-sm uppercase tracking-[0.15em]">
                            <span className="w-1.5 h-1.5 rounded-full bg-aurea-sun animate-pulse" />
                            Solaris Active
                        </div>
                    </div>
                </header>

                <div className="flex-1 p-4 md:p-6 overflow-hidden h-full relative z-10">
                    <div className="max-w-7xl mx-auto h-full flex flex-col">
                        {children}
                    </div>
                </div>

                {/* Floating Assistant */}
                <div className="absolute bottom-8 right-8 z-50">
                    <DrStrangeAssistant />
                </div>
            </main>
        </div>
    );
}
