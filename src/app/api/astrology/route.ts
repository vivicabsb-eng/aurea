import { NextResponse } from 'next/server';
import { generateText } from 'ai';
import { getModelProvider } from '@/lib/agents';

export const dynamic = 'force-dynamic';

// NATAL_VIVI was unused, removed.

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const isPrevisional = searchParams.get('previsional') === 'true';
        const today = new Date().toLocaleDateString('pt-BR');

        const provider = getModelProvider('google');
        const model = provider('gemini-2.0-flash');

        const prompt = isPrevisional
            ? `Como Aurea, a Astróloga Previsional, identifique os trânsitos e retrogradações MAIS IMPORTANTES que ocorrerão nos próximos 7 dias para a Viviane (nascida em 21/12/1989 10:32 Brasília).
               
               DADOS NATAIS PARA PREVISÃO:
               - Sol: 269.62° (Capricórnio 29°)
               - Lua: 196.29° (Libra 16°)
               - ASC: 321.87° (Aquário 21°)
               - Mercúrio: 289.43° | Vênus: 305.23° | Marte: 242.31° | Júpiter: 96.63° | Saturno: 284.37°
               
               Foque em alertas de 'cuidado' ou 'oportunidade' baseados nos trânsitos atuais contra estes pontos.
               
               Retorne APENAS um JSON no formato:
               {
                   "alerts": [
                       { "date": "...", "title": "...", "description": "...", "severity": "low|medium|high" },
                       ...
                   ]
               }`
            : `Como a especialista Aurea (Astróloga e Secretária mística), forneça os dados astrológicos técnicos para hoje (${today}) em formato JSON para a Viviane (nascida em 21/12/1989 10:32 Brasília).
            
            DADOS NATAIS DA VIVIANE (REFERÊNCIA):
            - Sol: 269.62° | Lua: 196.29° | ASC: 321.87°
            - Mercúrio: 289.43° | Vênus: 305.23° | Marte: 242.31° | Júpiter: 96.63° | Saturno: 284.37°
            - Casas: H1: 321.87°, H4: 55.22°, H10: 232.54°
            
            Forneça um JSON ultra-detalhado contendo:
            1. planetPositions: (Sol, Lua, Mercúrio, Vênus, Marte, Júpiter, Saturno, Urano, Netuno, Plutão, Nodo Norte, Lilith, Quíron).
               Campos por planeta: name, symbol (☿, ♀, etc), sign, deg (0-29.59), longitude (0-360), house, isRetrograde, color.
            2. natalAspects: 4-5 trânsitos/aspectos fortes ocorrendo HOJE entre o céu atual e o mapa natal dela.
               Inclua: type (conjunção, trígono, quadratura, sextil, oposição), planetCurrent, planetNatal, meaning (descrição técnica e evolutiva), orb (distância em graus).
            3. numerology: O número do dia, seu nome técnico e significado profundo (Vibração Regente).
            4. aureaAdvice: Síntese mística e encorajadora.
            
            Retorne APENAS o JSON no seguinte formato:
            {
                "planetPositions": [
                    { "name": "Mercúrio", "symbol": "☿", "sign": "Capricórnio", "deg": 15.22, "longitude": 285.22, "house": "XI", "isRetrograde": false, "color": "text-blue-400" },
                    ...
                ],
                "natalAspects": [
                    { "type": "Trígono", "planetCurrent": "Júpiter", "planetNatal": "Sol", "meaning": "...", "orb": 1.2 }
                ],
                "numerology": { "value": 7, "name": "O Buscador", "meaning": "...", "study": "..." },
                "aureaAdvice": "..."
            }`;

        const { text } = await generateText({
            model,
            prompt,
        });

        const data = JSON.parse(text.replace(/```json|```/g, '').trim());
        return NextResponse.json(data);
    } catch (error) {
        console.error('Astrology API Error:', error);
        return NextResponse.json({
            planetPositions: [
                { name: 'Sol', symbol: '☉', sign: 'Peixes', deg: 17, min: 41, house: 'X', isRetrograde: false, color: 'text-amber-500' },
                { name: 'Lua', symbol: '☽', sign: 'Escorpião', deg: 13, min: 30, house: 'VIII', isRetrograde: false, color: 'text-indigo-400' },
            ],
            natalAspects: [
                { type: 'Trígono', planetCurrent: 'Júpiter', planetNatal: 'Sol', meaning: 'Expansão de consciência creativa.' }
            ],
            numerology: { value: 7, name: 'O Buscador', meaning: 'Foco no conhecimento interno.', study: 'Momento de silêncio e pesquisa.' },
            aureaAdvice: "As estrelas sugerem um dia de introspecção criativa. Confie na sua intuição. — Aurea"
        });
    }
}
