import urllib.request
import urllib.error
import json
import subprocess
import time
import sys
import os

PORT = 8000
TEST_URL = f"http://localhost:{PORT}"

def test_endpoints():
    print("--- Starting Backend API & Authentication Automated Verification Suite ---")
    
    # 1. Start server.py in background process
    print("Spawning server.py in background...")
    server_process = subprocess.Popen([sys.executable, "server.py"], stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    time.sleep(2.0) # wait for server to bind port
    
    if server_process.poll() is not None:
        print("ERROR: Server failed to start or immediately exited.")
        print(server_process.stderr.read().decode())
        sys.exit(1)
        
    try:
        # Test 1: GET /api/hospitals
        print("\nTest 1: Querying Nearby Hospitals (/api/hospitals)...")
        with urllib.request.urlopen(f"{TEST_URL}/api/hospitals") as response:
            assert response.status == 200, "Failed to load hospitals, status should be 200"
            data = json.loads(response.read().decode('utf-8'))
            assert isinstance(data, list), "Hospitals response should be a list"
            assert len(data) >= 6, "Should preload at least 6 default hospitals"
            print(f"✅ Success! Loaded {len(data)} Bangalore hospitals. Sample: {data[0]['name']} ({data[0]['area']})")

        # Test 2: GET /api/pharmacies
        print("\nTest 2: Querying Nearby Pharmacies (/api/pharmacies)...")
        with urllib.request.urlopen(f"{TEST_URL}/api/pharmacies") as response:
            assert response.status == 200, "Failed to load pharmacies, status should be 200"
            data = json.loads(response.read().decode('utf-8'))
            assert isinstance(data, list), "Pharmacies response should be a list"
            assert len(data) >= 4, "Should preload at least 4 default pharmacies"
            print(f"✅ Success! Loaded {len(data)} Bangalore pharmacies. Sample: {data[0]['name']} ({data[0]['area']})")

        # Test 3: GET /api/profile
        print("\nTest 3: Querying User Profile (/api/profile)...")
        with urllib.request.urlopen(f"{TEST_URL}/api/profile") as response:
            assert response.status == 200, "Failed to load profile, status should be 200"
            data = json.loads(response.read().decode('utf-8'))
            assert isinstance(data, dict), "Profile should be a JSON object"
            print(f"✅ Success! Loaded health profile for: {data['name']}, Blood Group: {data['blood_group']}")

        # Test 4: GET /api/medicines/search?query=Paracetamol
        print("\nTest 4: Searching Medicines (/api/medicines/search?query=Paracetamol)...")
        with urllib.request.urlopen(f"{TEST_URL}/api/medicines/search?query=Paracetamol") as response:
            assert response.status == 200
            data = json.loads(response.read().decode('utf-8'))
            assert isinstance(data, list)
            assert len(data) > 0, "Should return at least one Paracetamol recommendation"
            print(f"✅ Success! Found medicine match: {data[0]['generic_name']} (Branded equivalent: {data[0]['branded_name']})")

        # Test 5: POST /api/diagnose
        print("\nTest 5: Posting Symptoms Diagnostic Engine (/api/diagnose)...")
        req_data = json.dumps({"symptoms": "I have sudden high fever, skin rashes, and severe joint pain"}).encode('utf-8')
        req = urllib.request.Request(
            f"{TEST_URL}/api/diagnose",
            data=req_data,
            headers={'Content-Type': 'application/json'},
            method='POST'
        )
        with urllib.request.urlopen(req) as response:
            assert response.status == 200
            data = json.loads(response.read().decode('utf-8'))
            assert isinstance(data, list)
            assert len(data) > 0, "Symptom checker should yield a matching disease"
            top_match = data[0]
            assert top_match['disease']['name'] == 'Dengue', "Top matching disease for joint pain + rash should be Dengue"
            print(f"✅ Success! Diagnostic Engine returned: {top_match['disease']['name']} ({top_match['match_percentage']}% match match confidence)")

        # Test 6: Serve Static asset index.html
        print("\nTest 6: Testing static file delivery (GET /index.html)...")
        with urllib.request.urlopen(f"{TEST_URL}/index.html") as response:
            assert response.status == 200
            html = response.read().decode('utf-8')
            assert "<title>MediGuide" in html
            print("✅ Success! HTML SPA container delivered successfully.")

        # Test 7: POST /api/login (Success & Failure cases)
        print("\nTest 7: Querying User Authentication API (/api/login)...")
        # 7a. Valid Credentials login
        login_payload = json.dumps({"email": "chandan@example.com", "password": "password123"}).encode('utf-8')
        req = urllib.request.Request(
            f"{TEST_URL}/api/login",
            data=login_payload,
            headers={'Content-Type': 'application/json'},
            method='POST'
        )
        with urllib.request.urlopen(req) as response:
            assert response.status == 200
            data = json.loads(response.read().decode('utf-8'))
            assert data['status'] == 'success'
            assert 'token' in data
            assert data['user']['name'] == 'Chandan Kumar'
            print("✅ Success! Verified valid credentials login session initialization.")

        # 7b. Invalid Credentials login
        invalid_payload = json.dumps({"email": "chandan@example.com", "password": "wrongpassword"}).encode('utf-8')
        req_invalid = urllib.request.Request(
            f"{TEST_URL}/api/login",
            data=invalid_payload,
            headers={'Content-Type': 'application/json'},
            method='POST'
        )
        try:
            with urllib.request.urlopen(req_invalid) as response:
                assert False, "Should have failed with 401 Unauthorized"
        except urllib.error.HTTPError as e:
            assert e.code == 401, "Error code should be 401"
            data = json.loads(e.read().decode('utf-8'))
            assert data['status'] == 'error'
            print("✅ Success! Verified invalid credentials rejection and error toasts payload.")

        # Test 8: POST /api/signup (User registration and Profile sync)
        print("\nTest 8: Testing User Registration & Profile Sync API (/api/signup)...")
        signup_payload = json.dumps({
            "name": "Karthik Gowda",
            "email": "karthik@example.com",
            "password": "securepass123",
            "mobile": "9845012345",
            "dob": "1995-10-15",
            "gender": "Male",
            "city": "Bangalore"
        }).encode('utf-8')
        req_signup = urllib.request.Request(
            f"{TEST_URL}/api/signup",
            data=signup_payload,
            headers={'Content-Type': 'application/json'},
            method='POST'
        )
        with urllib.request.urlopen(req_signup) as response:
            assert response.status == 200
            data = json.loads(response.read().decode('utf-8'))
            assert data['status'] == 'success'
            print("✅ Success! Registered new user 'Karthik Gowda'.")

        # 8b. Verify synced profile has updated name and age automatically
        print("Checking profile sync after signup...")
        with urllib.request.urlopen(f"{TEST_URL}/api/profile") as response:
            data = json.loads(response.read().decode('utf-8'))
            assert data['name'] == 'Karthik Gowda', "Active profile name should automatically sync to Karthik Gowda"
            # Age from DoB: 2026 - 1995 = 31
            assert data['age'] == 31, f"Age should sync to 31, got {data['age']}"
            print("✅ Success! Checked automatic profile demographic synchronization.")

        print("\n🎉 ALL 8 AUTOMATED VERIFICATION TESTS COMPLETED SUCCESSFULY! 100% CORRECT.")
        
    finally:
        print("\nShutting down backend test server process...")
        server_process.terminate()
        server_process.wait()
        print("Test server closed cleanly.")

if __name__ == "__main__":
    # Seed fresh DB before running tests to ensure clean state
    os.system(f"{sys.executable} seed.py")
    test_endpoints()
