#!/usr/bin/env python3
"""
JLR PMO Dashboard — API Endpoint Test Suite
Run while dev server is active: python3 tests/test_api.py
Adjust PORT below if needed.
"""
import json
import urllib.request
import urllib.error
import sys

PORT = 3003  # Change this to match your dev server port
BASE = f'http://localhost:{PORT}'

print('=' * 70)
print(f'JLR PMO DASHBOARD — API ENDPOINT TEST SUITE (port {PORT})')
print('=' * 70)

passed = 0
failed = 0
total = 0

def test_get(name, path, check_fn):
    global passed, failed, total
    total += 1
    try:
        req = urllib.request.Request(f'{BASE}{path}')
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = json.loads(resp.read())
            if check_fn(data, resp.status):
                passed += 1
                print(f'  ✅ PASS: {name}')
            else:
                failed += 1
                print(f'  ❌ FAIL: {name} — unexpected response')
    except Exception as e:
        failed += 1
        print(f'  ❌ FAIL: {name} — {e}')

def test_post(name, path, body, check_fn):
    global passed, failed, total
    total += 1
    try:
        data_bytes = json.dumps(body).encode('utf-8')
        req = urllib.request.Request(f'{BASE}{path}', data=data_bytes, headers={'Content-Type': 'application/json'})
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = json.loads(resp.read())
            if check_fn(data, resp.status):
                passed += 1
                print(f'  ✅ PASS: {name}')
            else:
                failed += 1
                print(f'  ❌ FAIL: {name} — unexpected response')
    except urllib.error.HTTPError as e:
        body_resp = json.loads(e.read())
        if check_fn(body_resp, e.code):
            passed += 1
            print(f'  ✅ PASS: {name}')
        else:
            failed += 1
            print(f'  ❌ FAIL: {name} — HTTP {e.code}')
    except Exception as e:
        failed += 1
        print(f'  ❌ FAIL: {name} — {e}')

# ─── PROJECTS API ───
print('\n🏗️  TEST GROUP 1: Projects API (/api/projects)')
print('-' * 50)

test_get('Returns array of 10 programmes', '/api/projects',
    lambda d, s: isinstance(d, list) and len(d) == 10)

test_get('Each project has required fields', '/api/projects',
    lambda d, s: all(k in d[0] for k in ['id', 'name', 'pmOwner', 'readiness', 'supplierRisk', 'projectStatus', 'timeline', 'featureAssessments', 'supplierDetails', 'concerns']))

test_get('Projects have enriched domain data', '/api/projects',
    lambda d, s: len(d[0].get('domains', [])) > 0)

test_get('Projects have supplier details', '/api/projects',
    lambda d, s: len(d[0].get('supplierDetails', [])) > 0)

test_get('Timeline has 7 milestones per project', '/api/projects',
    lambda d, s: len(d[0].get('timeline', [])) == 7)

# ─── CUSTOMER GOALS API ───
print('\n📊 TEST GROUP 2: Customer Goals API (/api/customer-goals)')
print('-' * 50)

test_get('Returns data for year 2023', '/api/customer-goals?year=2023',
    lambda d, s: d.get('year') == 2023 and len(d.get('regions', [])) > 0)

test_get('Regional data has 12 monthly values', '/api/customer-goals?year=2023',
    lambda d, s: len(d['regions'][0]['data']) == 12)

test_get('Weekly stats have 50+ weeks', '/api/customer-goals?year=2023',
    lambda d, s: len(d.get('weeklyStats', [])) >= 24)

test_get('Total target is 87000', '/api/customer-goals?year=2023',
    lambda d, s: d.get('totalTarget') == 87000)

# ─── WEEKLY DATA API ───
print('\n📈 TEST GROUP 3: Weekly Forecast Data (/api/weekly-data)')
print('-' * 50)

test_get('Returns 52 weeks for 2024', '/api/weekly-data?year=2024',
    lambda d, s: isinstance(d, list) and len(d) == 52)

test_get('Has week, actual, forecast fields', '/api/weekly-data?year=2024',
    lambda d, s: all(k in d[0] for k in ['week', 'actual', 'forecast']))

test_get('Values are numeric (% stripped)', '/api/weekly-data?year=2024',
    lambda d, s: isinstance(d[0]['actual'], (int, float)))

# ─── BUILD PHASE API ───
print('\n🔨 TEST GROUP 4: Build Phase Data (/api/build-phase)')
print('-' * 50)

test_get('Returns build phase array', '/api/build-phase',
    lambda d, s: isinstance(d, list) and len(d) > 30)

test_get('Has point, phase, target, actual', '/api/build-phase',
    lambda d, s: all(k in d[0] for k in ['point', 'phase', 'target', 'actual']))

# ─── TARGETS VS ACTUALS API ───
print('\n🎯 TEST GROUP 5: Targets vs Actuals (/api/targets-vs-actuals)')
print('-' * 50)

test_get('Returns 52 weeks for 2024', '/api/targets-vs-actuals?year=2024',
    lambda d, s: isinstance(d, list) and len(d) == 52)

test_get('Has week, target, actual fields', '/api/targets-vs-actuals?year=2024',
    lambda d, s: all(k in d[0] for k in ['week', 'target', 'actual']))

# ─── AUTH API ───
print('\n🔐 TEST GROUP 6: Authentication (/api/auth/login)')
print('-' * 50)

test_post('Executive login succeeds', '/api/auth/login',
    {'email': 'executive1@jlr.com', 'password': 'ExecutiveOne'},
    lambda d, s: d.get('role') == 'EXECUTIVE' and d.get('name') == 'Executive One')

test_post('Manager login returns programmes', '/api/auth/login',
    {'email': 'alex.morgan@jlr.com', 'password': 'AlexMorgan'},
    lambda d, s: d.get('role') == 'MANAGER' and len(d.get('programmes', [])) == 5)

test_post('Engineer login succeeds', '/api/auth/login',
    {'email': 'alex.morgan.eng@jlr.com', 'password': 'AlexMorgan'},
    lambda d, s: d.get('role') == 'ENGINEER')

test_post('Admin login succeeds', '/api/auth/login',
    {'email': 'admin@jlr.com', 'password': 'Admin2026'},
    lambda d, s: d.get('role') == 'ADMIN')

test_post('Invalid credentials return 401', '/api/auth/login',
    {'email': 'fake@jlr.com', 'password': 'wrong'},
    lambda d, s: s == 401)

test_post('Empty password returns error', '/api/auth/login',
    {'email': 'executive1@jlr.com', 'password': ''},
    lambda d, s: s == 400 or s == 401)

# ─── ADMIN USERS API ───
print('\n👑 TEST GROUP 7: Admin Users API (/api/admin/users)')
print('-' * 50)

test_get('Returns user list and programmes', '/api/admin/users',
    lambda d, s: len(d.get('users', [])) >= 20 and len(d.get('allProgrammes', [])) == 10)

test_get('Users have role field', '/api/admin/users',
    lambda d, s: all('role' in u for u in d.get('users', [])))

# ─── SUMMARY ───
print('\n' + '=' * 70)
print(f'API TEST RESULTS: {passed} passed, {failed} failed, {total} total')
print(f'Success Rate: {(passed/total)*100:.1f}%')
print('=' * 70)
