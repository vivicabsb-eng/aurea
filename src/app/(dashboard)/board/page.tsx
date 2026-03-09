'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus, Type, Square, Minus, Hand,
    MousePointer, Trash2, StickyNote, Share2
} from 'lucide-react';

type BoardItem = {
    id: string;
    type: 'note' | 'text' | 'rect' | 'circle';
    x: number;
    y: number;
    width: number;
    height: number;
    content: string;
    color: string;
    rotation: number;
};

const STICKY_COLORS = [
    { bg: 'bg-[#FFF9C4]', border: 'border-[#FDD835]', text: 'text-yellow-900', name: 'Canário' },
    { bg: 'bg-[#E1F5FE]', border: 'border-[#4FC3F7]', text: 'text-blue-900', name: 'Céu' },
    { bg: 'bg-[#FCE4EC]', border: 'border-[#F06292]', text: 'text-pink-900', name: 'Rosa' },
    { bg: 'bg-[#E8F5E9]', border: 'border-[#81C784]', text: 'text-green-900', name: 'Menta' },
    { bg: 'bg-[#F3E5F5]', border: 'border-[#BA68C8]', text: 'text-purple-900', name: 'Lavanda' },
    { bg: 'bg-[#FFF3E0]', border: 'border-[#FFB74D]', text: 'text-orange-900', name: 'Pêssego' },
];

export default function BoardPage() {
    const [isMounted, setIsMounted] = useState(false);
    const [items, setItems] = useState<BoardItem[]>([]);

    // Default items for initial mount
    const initialItems: BoardItem[] = React.useMemo(() => [
        { id: '1', type: 'note', x: 200, y: 150, width: 200, height: 200, content: 'Visão Estratégica Aurea 2026 ☀️', color: STICKY_COLORS[0].bg, rotation: -2 },
        { id: '2', type: 'note', x: 500, y: 100, width: 200, height: 200, content: 'Implementar cálculos de efemérides na Rafiki', color: STICKY_COLORS[1].bg, rotation: 3 },
        { id: '3', type: 'note', x: 350, y: 400, width: 200, height: 200, content: 'Auditoria Ética do Dr. Strange: Checkpoint necessário', color: STICKY_COLORS[4].bg, rotation: 1 },
    ], []);

    const [tool, setTool] = useState<'select' | 'pan' | 'note'>('select');
    const [zoom, setZoom] = useState(1);
    const [pan, setPan] = useState({ x: 0, y: 0 });
    const [dragging, setDragging] = useState<string | null>(null);
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
    const [isPanning, setIsPanning] = useState(false);
    const [panStart, setPanStart] = useState({ x: 0, y: 0 });
    const [editingId, setEditingId] = useState<string | null>(null);
    const [spacePressed, setSpacePressed] = useState(false);
    const boardRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setIsMounted(true);
        setItems(initialItems);

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.code === 'Space') setSpacePressed(true);
        };
        const handleKeyUp = (e: KeyboardEvent) => {
            if (e.code === 'Space') setSpacePressed(false);
        };
        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        };
    }, [initialItems]);


    const addNote = useCallback(() => {
        const rect = boardRef.current?.getBoundingClientRect();
        const x = rect ? (rect.width / 2 - 100 - pan.x) / zoom : 100;
        const y = rect ? (rect.height / 2 - 100 - pan.y) / zoom : 100;

        const newItem: BoardItem = {
            id: Date.now().toString(),
            type: 'note',
            x, y,
            width: 200,
            height: 200,
            content: '',
            color: STICKY_COLORS[Math.floor(Math.random() * STICKY_COLORS.length)].bg,
            rotation: (Math.random() * 6) - 3,
        };
        setItems(prev => [...prev, newItem]);
        setEditingId(newItem.id);
    }, [pan, zoom]);

    const deleteItem = (id: string) => {
        setItems(prev => prev.filter(item => item.id !== id));
    };

    if (!isMounted) return <div className="flex-1 bg-white/20" />;

    const handleMouseDown = (e: React.MouseEvent, itemId?: string) => {
        if (itemId && tool === 'select') {
            const item = items.find(i => i.id === itemId);
            if (item) {
                const rect = boardRef.current?.getBoundingClientRect();
                if (rect) {
                    const mouseX = (e.clientX - rect.left - pan.x) / zoom;
                    const mouseY = (e.clientY - rect.top - pan.y) / zoom;
                    setDragging(itemId);
                    setDragOffset({ x: mouseX - item.x, y: mouseY - item.y });
                }
            }
        } else if (tool === 'pan' || e.button === 1 || (e.button === 0 && spacePressed)) {
            setIsPanning(true);
            setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
        }
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (dragging && tool === 'select') {
            const rect = boardRef.current?.getBoundingClientRect();
            if (rect) {
                const mouseX = (e.clientX - rect.left - pan.x) / zoom;
                const mouseY = (e.clientY - rect.top - pan.y) / zoom;
                setItems(prev => prev.map(item =>
                    item.id === dragging ? { ...item, x: mouseX - dragOffset.x, y: mouseY - dragOffset.y } : item
                ));
            }
        } else if (isPanning) {
            setPan({ x: e.clientX - panStart.x, y: e.clientY - panStart.y });
        }
    };

    const handleMouseUp = () => {
        setDragging(null);
        setIsPanning(false);
    };

    const handleWheel = (e: React.WheelEvent) => {
        if (e.ctrlKey) {
            e.preventDefault();
            const delta = e.deltaY > 0 ? -0.05 : 0.05;
            setZoom(prev => Math.min(3, Math.max(0.2, prev + delta)));
        } else {
            setPan(prev => ({ x: prev.x - e.deltaX, y: prev.y - e.deltaY }));
        }
    };

    return (
        <div className="h-full flex flex-col font-sans overflow-hidden bg-[#F4F4F4]">
            {/* Top Miro-like Header */}
            <div className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-6 shrink-0 z-30">
                <div className="flex items-center gap-4">
                    <div className="w-8 h-8 bg-aurea-sun rounded-md flex items-center justify-center text-white font-black">R</div>
                    <h1 className="text-sm font-bold text-gray-800">Cérebro Criativo / Board</h1>
                    <div className="h-4 w-px bg-gray-200 mx-2" />
                    <div className="flex -space-x-2">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="w-7 h-7 rounded-full border-2 border-white bg-aurea-creme overflow-hidden shadow-sm relative">
                                <Image src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i}`} alt="user" fill unoptimized />
                            </div>
                        ))}
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <button className="px-3 py-1.5 text-[11px] font-bold text-gray-500 hover:bg-gray-50 rounded-md flex items-center gap-2">
                        <Share2 className="w-3.5 h-3.5" /> Compartilhar
                    </button>
                    <button className="px-4 py-1.5 bg-blue-600 text-white text-[11px] font-bold rounded-md shadow-sm hover:bg-blue-700 transition-colors">
                        Exportar
                    </button>
                </div>
            </div>

            <div className="flex-1 relative overflow-hidden flex">
                {/* Vertical Toolbar */}
                <div className="absolute left-4 top-1/2 -translate-y-1/2 flex flex-col gap-2 bg-white rounded-xl p-2 shadow-2xl border border-gray-100 z-30">
                    <button
                        onClick={() => setTool('select')}
                        className={`p-3 rounded-lg transition-all ${tool === 'select' ? 'bg-blue-50 text-blue-600' : 'text-gray-400 hover:bg-gray-50'}`}
                        title="Selecionar"
                    >
                        <MousePointer className="w-5 h-5" />
                    </button>
                    <button
                        onClick={addNote}
                        className={`p-3 rounded-lg text-gray-400 hover:bg-gray-50 transition-all`}
                        title="Sticky Note"
                    >
                        <StickyNote className="w-5 h-5" />
                    </button>
                    <button
                        className={`p-3 rounded-lg text-gray-400 hover:bg-gray-50 transition-all`}
                        title="Formas"
                    >
                        <Square className="w-5 h-5" />
                    </button>
                    <button
                        className={`p-3 rounded-lg text-gray-400 hover:bg-gray-50 transition-all`}
                        title="Texto"
                    >
                        <Type className="w-5 h-5" />
                    </button>
                    <div className="h-px w-full bg-gray-100 my-1" />
                    <button
                        onClick={() => setTool('pan')}
                        className={`p-3 rounded-lg transition-all ${tool === 'pan' ? 'bg-blue-50 text-blue-600' : 'text-gray-400 hover:bg-gray-50'}`}
                        title="Mover"
                    >
                        <Hand className="w-5 h-5" />
                    </button>
                </div>

                {/* Bottom Zoom Controls */}
                <div className="absolute bottom-6 left-6 flex items-center gap-3 bg-white rounded-lg p-1 shadow-lg border border-gray-100 z-30">
                    <button onClick={() => setZoom(z => Math.max(0.2, z - 0.1))} className="p-2 hover:bg-gray-50 rounded text-gray-400"><Minus className="w-4 h-4" /></button>
                    <span className="text-[10px] font-bold text-gray-500 w-10 text-center">{Math.round(zoom * 100)}%</span>
                    <button onClick={() => setZoom(z => Math.min(3, z + 0.1))} className="p-2 hover:bg-gray-50 rounded text-gray-400"><Plus className="w-4 h-4" /></button>
                </div>

                {/* Canvas Container */}
                <div
                    ref={boardRef}
                    className={`flex-1 relative select-none ${tool === 'pan' ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'}`}
                    onMouseDown={(e) => handleMouseDown(e)}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                    onWheel={handleWheel}
                >
                    {/* Infinite Grid */}
                    <div
                        className="absolute inset-0 pointer-events-none"
                        style={{
                            backgroundImage: `radial-gradient(#E0E0E0 1px, transparent 1px)`,
                            backgroundSize: `${24 * zoom}px ${24 * zoom}px`,
                            backgroundPosition: `${pan.x}px ${pan.y}px`,
                        }}
                    />

                    {/* Transform Layer */}
                    <div
                        style={{
                            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                            transformOrigin: '0 0',
                            transition: isPanning ? 'none' : 'transform 0.1s ease-out'
                        }}
                    >
                        <AnimatePresence>
                            {items.map(item => (
                                <motion.div
                                    key={item.id}
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    style={{
                                        position: 'absolute',
                                        left: item.x,
                                        top: item.y,
                                        width: item.width,
                                        rotate: item.rotation,
                                    }}
                                    onMouseDown={(e) => {
                                        e.stopPropagation();
                                        handleMouseDown(e, item.id);
                                    }}
                                    className={`group ${tool === 'select' ? 'cursor-move' : ''}`}
                                >
                                    <div className={`${item.color} p-6 shadow-[0_10px_20px_rgba(0,0,0,0.1)] hover:shadow-[0_15px_30px_rgba(0,0,0,0.15)] transition-all relative border-b-2 border-r-2 border-black/5 min-h-[160px]`}>
                                        {/* Sticky Note Fold Effect */}
                                        <div className="absolute bottom-0 right-0 w-8 h-8 bg-black/5 group-hover:bg-black/10 transition-colors" style={{ clipPath: 'polygon(100% 0, 0 100%, 100% 100%)' }} />

                                        <button
                                            onClick={(e) => { e.stopPropagation(); deleteItem(item.id); }}
                                            className="absolute -top-3 -right-3 w-6 h-6 bg-white border border-gray-200 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 shadow-sm text-gray-400 hover:text-red-500 transition-all z-10"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>

                                        {editingId === item.id ? (
                                            <textarea
                                                autoFocus
                                                value={item.content}
                                                onChange={(e) => setItems(prev => prev.map(i => i.id === item.id ? { ...i, content: e.target.value } : i))}
                                                onBlur={() => setEditingId(null)}
                                                className="w-full h-full bg-transparent resize-none outline-none text-sm font-medium text-gray-800 leading-relaxed"
                                                style={{ minHeight: 120 }}
                                            />
                                        ) : (
                                            <p
                                                className="text-sm font-bold text-gray-800 leading-relaxed cursor-text whitespace-pre-wrap"
                                                onDoubleClick={() => setEditingId(item.id)}
                                            >
                                                {item.content || 'Dê um duplo clique para escrever...'}
                                            </p>
                                        )}
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </div>
    );
}
