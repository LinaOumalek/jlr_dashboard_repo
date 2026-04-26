#!/usr/bin/env python3
"""
JLR PMO Dashboard — Database Integrity Test Suite
Run from project root: python3 tests/test_database.py
"""
import sqlite3
import os

DB = os.path.join(os.path.dirname(__file__), '..', 'backend', 'db', 'data.db')
conn = sqlite3.connect(DB)
cur = conn.cursor()

print('=' * 70)
print('JLR PMO DASHBOARD — DATABASE INTEGRITY TEST SUITE')
print('=' * 70)

tests_passed = 0
tests_failed = 0
total = 0

def test(name, condition, detail=''):
    global tests_passed, tests_failed, total
    total += 1
    if condition:
        tests_passed += 1
        print(f'  ✅ PASS: {name}')
    else:
        tests_failed += 1
        print(f'  ❌ FAIL: {name} — {detail}')

# ─── TABLE EXISTENCE TESTS ───
print('\n📋 TEST GROUP 1: Database Schema Validation')
print('-' * 50)

expected_tables = ['programmes_timing', 'feature_readiness', 'supplier_readiness', 
                   'quality_wcpa', 'waiting_list', 'weekly_waiting_list', 
                   'weekly_data', 'build_phase_data', 'targets_vs_actuals', 'users', 'user_programmes']

cur.execute("SELECT name FROM sqlite_master WHERE type='table'")
actual_tables = [r[0] for r in cur.fetchall()]

for t in expected_tables:
    test(f'Table "{t}" exists', t in actual_tables, f'Missing table')

# ─── DATA POPULATION TESTS ───
print('\n📊 TEST GROUP 2: Data Population Checks')
print('-' * 50)

checks = [
    ('programmes_timing', 400),
    ('feature_readiness', 300),
    ('supplier_readiness', 400),
    ('quality_wcpa', 200),
    ('waiting_list', 80),
    ('weekly_waiting_list', 150),
    ('weekly_data', 100),
    ('build_phase_data', 60),
    ('users', 20),
]

for table, min_rows in checks:
    cur.execute(f'SELECT COUNT(*) FROM {table}')
    count = cur.fetchone()[0]
    test(f'{table}: {count} rows (min {min_rows})', count >= min_rows, f'Only {count} rows')

# ─── REFERENTIAL INTEGRITY TESTS ───
print('\n🔗 TEST GROUP 3: Referential Integrity')
print('-' * 50)

cur.execute('SELECT DISTINCT programme_name FROM feature_readiness')
feat_progs = [r[0] for r in cur.fetchall()]
cur.execute('SELECT DISTINCT Programme_ID FROM programmes_timing')
timing_progs = [r[0] for r in cur.fetchall()]
test('Feature programmes match timing programmes', set(feat_progs) == set(timing_progs))

cur.execute('SELECT DISTINCT programme_id FROM supplier_readiness')
sup_progs = [r[0] for r in cur.fetchall()]
test('Supplier programmes match timing programmes', set(sup_progs) == set(timing_progs))

cur.execute('SELECT DISTINCT programme_id FROM user_programmes')
user_progs = [r[0] for r in cur.fetchall()]
test('User programme assignments are valid', set(user_progs).issubset(set(timing_progs)))

cur.execute('SELECT DISTINCT user_email FROM user_programmes')
assigned_emails = [r[0] for r in cur.fetchall()]
cur.execute('SELECT email FROM users')
all_emails = [r[0] for r in cur.fetchall()]
test('Programme assignments reference valid users', set(assigned_emails).issubset(set(all_emails)))

# ─── ROLE-BASED ACCESS TESTS ───
print('\n🔐 TEST GROUP 4: Authentication & Role System')
print('-' * 50)

cur.execute('SELECT COUNT(*) FROM users WHERE role = "EXECUTIVE"')
test('Executive users exist', cur.fetchone()[0] >= 2)

cur.execute('SELECT COUNT(*) FROM users WHERE role = "MANAGER"')
test('Manager users exist', cur.fetchone()[0] >= 5)

cur.execute('SELECT COUNT(*) FROM users WHERE role = "ENGINEER"')
test('Engineer users exist', cur.fetchone()[0] >= 5)

cur.execute('SELECT COUNT(*) FROM users WHERE role = "ADMIN"')
test('Admin user exists', cur.fetchone()[0] >= 1)

cur.execute('''
    SELECT u.email, COUNT(up.programme_id) as prog_count 
    FROM users u 
    LEFT JOIN user_programmes up ON u.email = up.user_email 
    WHERE u.role = "MANAGER" 
    GROUP BY u.email
''')
managers = cur.fetchall()
managers_with_progs = [m for m in managers if m[1] > 0]
test(f'Managers have programme assignments ({len(managers_with_progs)}/{len(managers)})', len(managers_with_progs) > 0)

# ─── DATA QUALITY TESTS ───
print('\n✨ TEST GROUP 5: Data Quality Validation')
print('-' * 50)

cur.execute('SELECT COUNT(*) FROM programmes_timing WHERE Programme_ID IS NULL OR Programme_ID = ""')
test('No null Programme_IDs', cur.fetchone()[0] == 0)

cur.execute('SELECT COUNT(*) FROM programmes_timing WHERE Project_Status IS NULL OR Project_Status = ""')
test('All programmes have status', cur.fetchone()[0] == 0)

cur.execute('SELECT DISTINCT Project_Status FROM programmes_timing')
statuses = [r[0] for r in cur.fetchall()]
valid_statuses = {'On Track', 'At Risk', 'Delayed'}
test(f'Valid project statuses: {statuses}', set(statuses).issubset(valid_statuses))

cur.execute('SELECT COUNT(*) FROM supplier_readiness WHERE typeof(psw_variance_days) != "integer"')
non_int = cur.fetchone()[0]
test('Supplier variance days are numeric', non_int == 0, f'{non_int} non-numeric')

cur.execute('SELECT MIN(score), MAX(score) FROM quality_wcpa')
min_s, max_s = cur.fetchone()
test(f'Quality scores in valid range (min={min_s}, max={max_s})', min_s >= 1 and max_s <= 10)

cur.execute('SELECT COUNT(DISTINCT Programme_ID) FROM programmes_timing')
prog_count = cur.fetchone()[0]
test(f'Expected 10 programmes, found {prog_count}', prog_count == 10)

# ─── SUMMARY ───
print('\n' + '=' * 70)
print(f'TEST RESULTS: {tests_passed} passed, {tests_failed} failed, {total} total')
print(f'Success Rate: {(tests_passed/total)*100:.1f}%')
print('=' * 70)

conn.close()
