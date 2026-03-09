'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface Planet {
    name: string;
    symbol: string;
    longitude: number; // 0-360
    color: string;
}

interface AstronomyMandalaProps {
    planets: Planet[];
    houses?: number[]; // longitude of house cusps
}

const SIGNS = [
    { name: 'Áries', symbol: '♈' }, { name: 'Touro', symbol: '♉' }, { name: 'Gêmeos', symbol: '♊' },
    { name: 'Câncer', symbol: '♋' }, { name: 'Leão', symbol: '♌' }, { name: 'Virgem', symbol: '♍' },
    { name: 'Libra', symbol: '♎' }, { name: 'Escorpião', symbol: '♏' }, { name: 'Sagitário', symbol: '♐' },
    { name: 'Capricórnio', symbol: '♑' }, { name: 'Aquário', symbol: '♒' }, { name: 'Peixes', symbol: '♓' }
];

export default function AstronomyMandala({ planets }: AstronomyMandalaProps) {
    const size = 300;
    const center = size / 2;
    const radius = size * 0.4;
    const innerRadius = radius * 0.7;

    return (
        <div className="relative flex items-center justify-center p-4">
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="overflow-visible">
                {/* Outer Ring - Zodíaco */}
                <circle cx={center} cy={center} r={radius} fill="none" stroke="#fce7d2" strokeWidth="20" strokeOpacity="0.3" />

                {/* Sign Dividers */}
                {Array.from({ length: 12 }).map((_, i) => {
                    const angle = (i * 30) * (Math.PI / 180);
                    const x1 = center + radius * Math.cos(angle);
                    const y1 = center + radius * Math.sin(angle);
                    const x2 = center + (radius + 10) * Math.cos(angle);
                    const y2 = center + (radius + 10) * Math.sin(angle);

                    return (
                        <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#f59e0b" strokeWidth="0.5" strokeOpacity="0.5" />
                    );
                })}

                {/* Sign Symbols */}
                {SIGNS.map((sign, i) => {
                    const angle = (i * 30 + 15) * (Math.PI / 180);
                    const x = center + (radius + 18) * Math.cos(angle);
                    const y = center + (radius + 18) * Math.sin(angle);
                    return (
                        <text
                            key={sign.name}
                            x={x}
                            y={y}
                            textAnchor="middle"
                            dominantBaseline="middle"
                            className="text-[10px] fill-aurea-sun font-bold opacity-60"
                        >
                            {sign.symbol}
                        </text>
                    );
                })}

                {/* Inner Circle (Earth/Center) */}
                <circle cx={center} cy={center} r={innerRadius} fill="none" stroke="#fce7d2" strokeWidth="1" strokeDasharray="4 4" />

                {/* Planets */}
                {planets.map((planet) => {
                    // Logic: 0 longitude = 180 degrees in SVG (left side) or customized mapping.
                    // Astronomic charts usually show AC at 9 o'clock. 
                    const angle = (planet.longitude - 180) * (Math.PI / 180);
                    const x = center + innerRadius * Math.cos(angle);
                    const y = center + innerRadius * Math.sin(angle);

                    return (
                        <g key={planet.name}>
                            <motion.line
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 0.2 }}
                                x1={center} y1={center} x2={x} y2={y}
                                stroke="#f59e0b" strokeWidth="0.5"
                            />
                            <motion.circle
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                cx={x} cy={y} r="3"
                                fill="#f59e0b"
                            />
                            <text
                                x={x + 8 * Math.cos(angle)}
                                y={y + 8 * Math.sin(angle)}
                                textAnchor="middle"
                                dominantBaseline="middle"
                                className={`text-[12px] font-bold ${planet.color || 'fill-gray-600'}`}
                            >
                                {planet.symbol}
                            </text>
                        </g>
                    );
                })}

                {/* Center Sun Symbol */}
                <circle cx={center} cy={center} r="4" fill="#f59e0b" fillOpacity="0.2" />
                <circle cx={center} cy={center} r="2" fill="#f59e0b" />
            </svg>

            {/* Legend Overlay */}
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                <div className="w-16 h-16 border border-dashed border-aurea-sun/20 rounded-full animate-spin-slow" />
            </div>
        </div>
    );
}
