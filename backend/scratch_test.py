import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__)))
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

print("--- Testing Login with non-existent user ---")
try:
    response = client.post("/api/auth/login", json={"email": "nonexistent@example.com", "password": "password"})
    print("Status code:", response.status_code)
    print("Response JSON:", response.json())
except Exception as e:
    import traceback
    traceback.print_exc()

print("--- Testing Login with demo user ---")
token = None
try:
    response = client.post("/api/auth/login", json={"email": "demo@unicare.ai", "password": "password123"})
    print("Status code:", response.status_code)
    token = response.json().get("token")
except Exception as e:
    import traceback
    traceback.print_exc()

if token:
    print("--- Testing /api/dashboard/profile (GET) ---")
    try:
        headers = {"Authorization": f"Bearer {token}"}
        response = client.get("/api/dashboard/profile", headers=headers)
        print("Status code:", response.status_code)
        profile_data = response.json().get("profile")
        if profile_data:
            print("Decrypted Medical History:", profile_data.get("medicalHistory"))
            print("Decrypted Allergies:", profile_data.get("allergies"))
        
        # Test Updating Profile
        print("--- Testing /api/dashboard/profile (PUT - Save Encrypted) ---")
        update_payload = {
            "age": 28,
            "height": 180.0,
            "weight": 75.0,
            "medicalHistory": "High blood pressure",
            "allergies": "Peanuts",
            "healthGoals": "Cardiovascular endurance",
            "cycleLength": None,
            "lastPeriodDate": None,
            "conditions": None,
            "bloodGroup": None,
            "pregnancyStatus": "not_pregnant"
        }
        res_put = client.put("/api/dashboard/profile", json=update_payload, headers=headers)
        print("Put Status code:", res_put.status_code)
        
        # Get again to check decryption
        res_get = client.get("/api/dashboard/profile", headers=headers)
        print("Get Decrypted Medical History:", res_get.json().get("profile", {}).get("medicalHistory"))
        print("Get Decrypted Allergies:", res_get.json().get("profile", {}).get("allergies"))
        
    except Exception as e:
        import traceback
        traceback.print_exc()

    print("--- Testing /api/chat ---")
    try:
        headers = {"Authorization": f"Bearer {token}"}
        response = client.post("/api/chat", json={"message": "pcos"}, headers=headers)
        print("Status code:", response.status_code)
        print("Response JSON:", response.json())
    except Exception as e:
        import traceback
        traceback.print_exc()



