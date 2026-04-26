#!/usr/bin/env python3
"""
JLR PMO Dashboard — Admin CSV Upload Integration Test
Run while dev server is active: python3 tests/test_csv_upload.py
Adjust PORT below if needed.
"""
import json
import urllib.request
import urllib.error
import tempfile
import os

PORT = 3003  # Change this to match your dev server port
BASE = f'http://localhost:{PORT}'

print('=' * 70)
print(f'JLR PMO DASHBOARD — CSV UPLOAD INTEGRATION TEST (port {PORT})')
print('=' * 70)

passed = 0
failed = 0
total = 0

def test(name, condition, detail=''):
    global passed, failed, total
    total += 1
    if condition:
        passed += 1
        print(f'  ✅ PASS: {name}')
    else:
        failed += 1
        print(f'  ❌ FAIL: {name} — {detail}')

def multipart_upload(url, filepath, table_name):
    """Upload a file using multipart/form-data"""
    boundary = '----TestBoundary12345'
    
    with open(filepath, 'rb') as f:
        file_data = f.read()
    
    filename = os.path.basename(filepath)
    
    body = (
        f'--{boundary}\r\n'
        f'Content-Disposition: form-data; name="table"\r\n\r\n'
        f'{table_name}\r\n'
        f'--{boundary}\r\n'
        f'Content-Disposition: form-data; name="file"; filename="{filename}"\r\n'
        f'Content-Type: text/csv\r\n\r\n'
    ).encode('utf-8') + file_data + f'\r\n--{boundary}--\r\n'.encode('utf-8')
    
    req = urllib.request.Request(
        url,
        data=body,
        headers={'Content-Type': f'multipart/form-data; boundary={boundary}'}
    )
    
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            return json.loads(resp.read()), resp.status
    except urllib.error.HTTPError as e:
        return json.loads(e.read()), e.code

# ─── TEST 1: Upload test CSV ───
print('\n📤 TEST GROUP 1: CSV Upload Functionality')
print('-' * 50)

# Create test CSV
test_csv = tempfile.NamedTemporaryFile(mode='w', suffix='.csv', delete=False)
test_csv.write('Build phase,Target,Actual\n')
test_csv.write('Test_Upload_1,99.0,88.0\n')
test_csv.write('Test_Upload_2,77.0,66.0\n')
test_csv.close()

data, status = multipart_upload(f'{BASE}/api/admin/upload', test_csv.name, 'build_phase_data')
test('Upload test CSV returns success', data.get('success') == True, str(data))
test('Correct row count inserted', data.get('rowsInserted') == 2, f"Got {data.get('rowsInserted')}")

# ─── TEST 2: Verify data changed ───
print('\n🔍 TEST GROUP 2: Data Verification After Upload')
print('-' * 50)

try:
    req = urllib.request.Request(f'{BASE}/api/build-phase')
    with urllib.request.urlopen(req, timeout=10) as resp:
        bp_data = json.loads(resp.read())
    test('Build phase API returns test data', len(bp_data) == 2, f'Got {len(bp_data)} rows')
    test('First row is Test_Upload_1', bp_data[0].get('phase') == 'Test_Upload_1', str(bp_data[0]))
except Exception as e:
    test('Build phase API accessible', False, str(e))
    test('Data verification', False, 'API not reachable')

# ─── TEST 3: Restore original data ───
print('\n♻️  TEST GROUP 3: Data Restoration')
print('-' * 50)

original_csv = os.path.join(os.path.dirname(__file__), '..', 'backend', 'db', 'build_phase.csv')
if os.path.exists(original_csv):
    data, status = multipart_upload(f'{BASE}/api/admin/upload', original_csv, 'build_phase_data')
    test('Original data restored', data.get('success') == True, str(data))
    test(f'Original row count ({data.get("rowsInserted")})', data.get('rowsInserted', 0) > 30, f"Got {data.get('rowsInserted')}")
    
    # Verify restoration
    try:
        req = urllib.request.Request(f'{BASE}/api/build-phase')
        with urllib.request.urlopen(req, timeout=10) as resp:
            bp_data = json.loads(resp.read())
        test('API returns original data', len(bp_data) > 30, f'Got {len(bp_data)} rows')
    except Exception as e:
        test('Restoration verification', False, str(e))
else:
    test('Original CSV found', False, f'Not at {original_csv}')

# Cleanup
os.unlink(test_csv.name)

# ─── SUMMARY ───
print('\n' + '=' * 70)
print(f'CSV UPLOAD TEST RESULTS: {passed} passed, {failed} failed, {total} total')
print(f'Success Rate: {(passed/total)*100:.1f}%')
print('=' * 70)
