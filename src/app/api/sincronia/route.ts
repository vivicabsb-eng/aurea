/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from 'next/server';
import ical from 'ical';
import fs from 'fs';
import path from 'path';


export const dynamic = 'force-dynamic';

const ICAL_URLS = [
    "https://calendar.google.com/calendar/ical/vivica.bsb%40gmail.com/public/basic.ics",
    "https://calendar.google.com/calendar/ical/bd5484f9cd115cc400df8465ec3e0d88bdd82c92103d64bc49fd069cd0ad4684%40group.calendar.google.com/public/basic.ics",
    "https://calendar.google.com/calendar/ical/fd2b1db80b2cb80ab8c575d97f62063ce600d5da317bcf5119fef8ca9e2a9735%40group.calendar.google.com/public/basic.ics",
    "https://calendar.google.com/calendar/ical/udv.org.br_b7kmov61e0ie2qesqaa1bkka2g%40group.calendar.google.com/public/basic.ics",
    "https://calendar.google.com/calendar/ical/1l8lpthuirule071cng28e04t4%40group.calendar.google.com/public/basic.ics",
    "https://calendar.google.com/calendar/ical/fctjtac7267ch0fsn0p8rfhah0%40group.calendar.google.com/public/basic.ics",
    "https://calendar.google.com/calendar/ical/en.brazilian%23holiday%40group.v.calendar.google.com/public/basic.ics",
];

export async function GET() {
    try {
        const TODOIST_TOKEN = process.env.TODOIST_TOKEN;
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const results: { events: any[], tasks: any[] } = {
            events: [],
            tasks: [],
        };
        // 1. Fetch Google Calendar Events
        try {
            const eventPromises = ICAL_URLS.map(async (url) => {
                try {
                    const response = await fetch(url);
                    const dataText = await response.text();
                    const data = ical.parseICS(dataText);

                    const todayEvents = [];
                    for (const k in data) {
                        const ev = data[k] as Record<string, any>;
                        if (ev && ev.type === 'VEVENT') {
                            const start = new Date(ev.start);
                            if (start.toDateString() === today.toDateString()) {
                                todayEvents.push({
                                    id: ev.uid,
                                    summary: ev.summary,
                                    start: start.toISOString(),
                                    allDay: ev.datetype === 'date',
                                    source: 'google'
                                });
                            }
                        }
                    }
                    return todayEvents;
                } catch (e) {
                    console.error('Individual Calendar URL Fetch Error:', url, e);
                    return [];
                }
            });

            const allCalendarEvents = await Promise.all(eventPromises);
            results.events = allCalendarEvents.flat();
        } catch (err) {
            console.error('Calendar Fetch Error:', err);
        }

        // 2. Fetch Local Events
        try {
            const localPath = path.join(process.cwd(), 'data', 'calendar.json');
            if (fs.existsSync(localPath)) {
                const localData = JSON.parse(fs.readFileSync(localPath, 'utf8'));
                const todayStr = today.toISOString().split('T')[0];
                const localTodayEvents = (localData.events || []).filter((e: any) => e.start.startsWith(todayStr));
                results.events.push(...localTodayEvents.map((e: any) => ({ ...e, source: 'local' })));
            }
        } catch (err) {
            console.error('Local Calendar Fetch Error:', err);
        }

        results.events.sort((a: any, b: any) =>
            new Date(a.start).getTime() - new Date(b.start).getTime()
        );

        // 3. Fetch Todoist Tasks
        if (TODOIST_TOKEN) {
            try {
                const res = await fetch('https://api.todoist.com/rest/v2/tasks', {
                    headers: { 'Authorization': `Bearer ${TODOIST_TOKEN}` }
                });

                if (res.ok) {
                    const allTasks = await res.json();
                    const todayStr = today.toISOString().split('T')[0];

                    results.tasks = allTasks
                        .filter((t: any) => {
                            const due = t.due ? t.due.date : null;
                            return due && due <= todayStr;
                        })
                        .map((t: any) => ({
                            id: t.id,
                            content: t.content,
                            priority: t.priority,
                            overdue: t.due ? t.due.date < todayStr : false
                        }));
                }
            } catch (err) {
                console.error('Todoist Fetch Error:', err);
            }
        }

        return NextResponse.json(results);
    } catch (error) {
        console.error('CRITICAL: sincronia API crashed:', error);
        return NextResponse.json({ events: [], tasks: [], error: 'Sincronia Astral Instável' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { type, summary, content, start, due_string } = body;

        if (type === 'task') {
            const token = process.env.TODOIST_TOKEN;
            if (!token) throw new Error('Todoist token missing');
            const res = await fetch('https://api.todoist.com/rest/v2/tasks', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ content: summary || content, due_string: due_string || 'today' })
            });
            const data = await res.json();
            return NextResponse.json({ success: true, item: data });
        } else {
            // Local Appointment
            const dataDir = path.join(process.cwd(), 'data');
            if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);
            const localPath = path.join(dataDir, 'calendar.json');

            let localData = { events: [] };
            if (fs.existsSync(localPath)) localData = JSON.parse(fs.readFileSync(localPath, 'utf8'));

            const newEvent = {
                id: Math.random().toString(36).substr(2, 9),
                summary,
                start: start || new Date().toISOString(),
                createdAt: new Date().toISOString()
            };

            (localData.events as unknown[]).push(newEvent);
            fs.writeFileSync(localPath, JSON.stringify(localData, null, 2));
            return NextResponse.json({ success: true, item: newEvent });
        }
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Erro desconhecido';
        return NextResponse.json({ success: false, error: message }, { status: 500 });
    }
}
