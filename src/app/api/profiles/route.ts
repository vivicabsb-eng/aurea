import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const PROFILE_DIR = path.join(process.cwd(), 'data', 'profiles');

export async function GET() {
    try {
        if (!fs.existsSync(PROFILE_DIR)) {
            fs.mkdirSync(PROFILE_DIR, { recursive: true });
        }
        const files = fs.readdirSync(PROFILE_DIR).filter(f => f.endsWith('.json'));
        const profiles = files.map(f => JSON.parse(fs.readFileSync(path.join(PROFILE_DIR, f), 'utf8')));

        // If no profiles, return empty or a default template if you prefer, but let's stick to simple
        return NextResponse.json(profiles);
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const profile = await req.json();
        if (!profile.id) profile.id = Math.random().toString(36).substr(2, 9);

        if (!fs.existsSync(PROFILE_DIR)) {
            fs.mkdirSync(PROFILE_DIR, { recursive: true });
        }

        fs.writeFileSync(path.join(PROFILE_DIR, `${profile.id}.json`), JSON.stringify(profile, null, 2), 'utf8');
        return NextResponse.json({ success: true, profile });
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
