// app/api/admin/users/route.ts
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

// GET — list all users with their programme assignments
export async function GET() {
  try {
    const db = await getDB();

    const users = await db.all('SELECT id, name, email, password, role FROM users ORDER BY role, name');

    // Get programme assignments for managers
    const assignments = await db.all('SELECT user_email, programme_id FROM user_programmes ORDER BY user_email');
    const assignmentMap: Record<string, string[]> = {};
    for (const a of assignments) {
      if (!assignmentMap[a.user_email]) assignmentMap[a.user_email] = [];
      assignmentMap[a.user_email].push(a.programme_id);
    }

    // Get all available programmes
    const programmes = await db.all('SELECT DISTINCT Programme_ID FROM programmes_timing ORDER BY Programme_ID');
    const allProgrammes = programmes.map((p: any) => p.Programme_ID);

    const result = users.map((u: any) => ({
      ...u,
      programmes: assignmentMap[u.email] || [],
    }));

    return NextResponse.json({ users: result, allProgrammes });
  } catch (err: any) {
    console.error('Get users error:', err?.message);
    return NextResponse.json({ error: err?.message || 'Failed to load users' }, { status: 500 });
  }
}

// POST — add a new user
export async function POST(request: Request) {
  try {
    const { name, email, password, role, programmes } = await request.json();

    if (!name || !email || !password || !role) {
      return NextResponse.json({ error: 'Name, email, password, and role are required' }, { status: 400 });
    }

    if (!['EXECUTIVE', 'MANAGER', 'ENGINEER', 'ADMIN'].includes(role)) {
      return NextResponse.json({ error: 'Invalid role' }, { status: 400 });
    }

    const db = await getDB();

    // Check if email already exists
    const existing = await db.get('SELECT id FROM users WHERE email = ?', [email]);
    if (existing) {
      return NextResponse.json({ error: 'Email already exists' }, { status: 409 });
    }

    await db.run(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, password, role]
    );

    // Add programme assignments for managers
    if (role === 'MANAGER' && programmes && Array.isArray(programmes)) {
      for (const prog of programmes) {
        await db.run(
          'INSERT OR IGNORE INTO user_programmes (user_email, programme_id) VALUES (?, ?)',
          [email, prog]
        );
      }
    }

    return NextResponse.json({ success: true, message: `User ${name} created` });
  } catch (err: any) {
    console.error('Add user error:', err?.message);
    return NextResponse.json({ error: err?.message || 'Failed to add user' }, { status: 500 });
  }
}

// DELETE — remove a user
export async function DELETE(request: Request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json({ error: 'Email required' }, { status: 400 });
    }

    const db = await getDB();

    // Don't allow deleting the last admin
    const adminCount = await db.get("SELECT COUNT(*) as count FROM users WHERE role = 'ADMIN'");
    const user = await db.get('SELECT role FROM users WHERE email = ?', [email]);
    if (user?.role === 'ADMIN' && adminCount?.count <= 1) {
      return NextResponse.json({ error: 'Cannot delete the last admin' }, { status: 400 });
    }

    await db.run('DELETE FROM user_programmes WHERE user_email = ?', [email]);
    await db.run('DELETE FROM users WHERE email = ?', [email]);

    return NextResponse.json({ success: true, message: `User ${email} deleted` });
  } catch (err: any) {
    console.error('Delete user error:', err?.message);
    return NextResponse.json({ error: err?.message || 'Failed to delete user' }, { status: 500 });
  }
}

// PUT — update user programmes
export async function PUT(request: Request) {
  try {
    const { email, programmes } = await request.json();

    if (!email || !Array.isArray(programmes)) {
      return NextResponse.json({ error: 'Email and programmes array required' }, { status: 400 });
    }

    const db = await getDB();

    // Clear existing and re-insert
    await db.run('DELETE FROM user_programmes WHERE user_email = ?', [email]);
    for (const prog of programmes) {
      await db.run(
        'INSERT INTO user_programmes (user_email, programme_id) VALUES (?, ?)',
        [email, prog]
      );
    }

    return NextResponse.json({ success: true, message: `Programmes updated for ${email}` });
  } catch (err: any) {
    console.error('Update programmes error:', err?.message);
    return NextResponse.json({ error: err?.message || 'Failed to update' }, { status: 500 });
  }
}
