// app/api/auth/login/route.ts
import { NextResponse } from 'next/server';
import path from 'path';
import { open } from 'sqlite';
import sqlite3 from 'sqlite3';

async function getDB() {
  return open({
    filename: path.join(process.cwd(), 'backend', 'db', 'data.db'),
    driver: sqlite3.Database,
  });
}

// GET for testing: /api/auth/login?email=executive1@jlr.com&password=ExecutiveOne
export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const email = url.searchParams.get('email');
    const password = url.searchParams.get('password');

    if (!email || !password) {
      return NextResponse.json({ error: 'email and password params required' }, { status: 400 });
    }

    const db = await getDB();
    const user = await db.get(
      'SELECT name, email, role FROM users WHERE email = ? AND password = ?',
      [email.toLowerCase().trim(), password]
    );

    if (!user) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    let programmes: string[] = [];
    if (user.role === 'MANAGER') {
      const rows = await db.all(
        'SELECT programme_id FROM user_programmes WHERE user_email = ?',
        [user.email]
      );
      programmes = rows.map((r: any) => r.programme_id);
    }

    return NextResponse.json({ name: user.name, email: user.email, role: user.role, programmes });
  } catch (err: any) {
    console.error('GET Login error:', err?.message, err?.stack);
    return NextResponse.json({ error: err?.message || 'Unknown error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    let body;
    try {
      body = await request.json();
    } catch (parseErr: any) {
      console.error('Body parse error:', parseErr?.message);
      return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
    }

    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password required' }, { status: 400 });
    }

    const db = await getDB();

    const user = await db.get(
      'SELECT name, email, role FROM users WHERE email = ? AND password = ?',
      [email.toLowerCase().trim(), password]
    );

    if (!user) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
    }

    let programmes: string[] = [];
    if (user.role === 'MANAGER') {
      const rows = await db.all(
        'SELECT programme_id FROM user_programmes WHERE user_email = ?',
        [user.email]
      );
      programmes = rows.map((r: any) => r.programme_id);
    }

    return NextResponse.json({
      name: user.name,
      email: user.email,
      role: user.role,
      programmes,
    });
  } catch (err: any) {
    console.error('POST Login error:', err?.message, err?.stack);
    return NextResponse.json({ error: err?.message || 'Unknown error' }, { status: 500 });
  }
}
