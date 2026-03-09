import { NextResponse } from 'next/server';

export async function GET() {
    return NextResponse.json({
        status: 'online',
        timestamp: new Date().toISOString(),
        system: 'Áurea Solaris',
        active_agents: ['Rafiki', 'Stark', 'Molly', 'Uncle Duck', 'Alfred', 'Dr. Estranho']
    });
}
