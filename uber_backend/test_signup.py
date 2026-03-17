import urllib.request
import json
import urllib.error
import time

BASE = "http://127.0.0.1:8000/api/v1/auth"

def post(endpoint, payload):
    url = f"{BASE}/{endpoint}"
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(url, data=data, headers={"Content-Type": "application/json"})
    try:
        response = urllib.request.urlopen(req)
        body = response.read().decode()
        print(f"[{endpoint}] SUCCESS: {body}")
        return json.loads(body)
    except urllib.error.HTTPError as e:
        body = e.read().decode()
        print(f"[{endpoint}] ERROR {e.code}: {body}")
        return None

email = f"testuser_{int(time.time())}@gmail.com"
print(f"Testing with email: {email}\n")

# 1. Signup
print("=== SIGNUP ===")
result = post("signup", {
    "email": email,
    "first_name": "Test",
    "last_name": "User",
    "phone_number": "1234567890",
    "password": "Test12345!"
})

if result:
    print("\n=== LOGIN ===")
    post("login", {
        "email": email,
        "password": "Test12345!"
    })
