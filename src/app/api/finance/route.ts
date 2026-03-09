import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const DATA_FILE = path.join(process.cwd(), 'data', 'finance.json');

// Ensure data directory exists
if (!fs.existsSync(path.join(process.cwd(), 'data'))) {
    fs.mkdirSync(path.join(process.cwd(), 'data'));
}

// Ensure file exists with initial data
if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify({
        transactions: [],
        stats: {
            liquidity: 124500,
            investments: 85200,
            monthlyExpenses: 8450,
            netWorth: 210000
        }
    }, null, 2));
}

export async function GET() {
    try {
        const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
        return NextResponse.json(data);
    } catch {
        return NextResponse.json({ error: 'Failed to load finance data' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const payload = await req.json();
        const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));

        // n8n OCR mapping
        const newTransaction = {
            id: Date.now().toString(),
            date: payload.date || new Date().toISOString(),
            description: payload.description || 'Nova Transação',
            value: Number(payload.value) || 0,
            category: payload.category || 'Geral',
            type: payload.type || (payload.value < 0 ? 'expense' : 'income')
        };

        data.transactions.unshift(newTransaction);

        // Limit history to 50
        if (data.transactions.length > 50) {
            data.transactions = data.transactions.slice(0, 50);
        }

        // Auto-update expenses if it's an expense this month
        const now = new Date();
        const isThisMonth = new Date(newTransaction.date).getMonth() === now.getMonth();
        if (newTransaction.type === 'expense' && isThisMonth) {
            data.stats.monthlyExpenses += Math.abs(newTransaction.value);
        } else if (newTransaction.type === 'income' && isThisMonth) {
            // Logic for income if needed
        }

        // Update liquidity
        data.stats.liquidity += newTransaction.value;
        data.stats.netWorth += newTransaction.value;

        fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));

        return NextResponse.json({ success: true, transaction: newTransaction });
    } catch {
        return NextResponse.json({ error: 'Failed to save transaction' }, { status: 500 });
    }
}
