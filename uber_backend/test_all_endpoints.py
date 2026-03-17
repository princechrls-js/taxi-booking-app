import urllib.request
import json
import urllib.error
import time

BASE_URL = "http://127.0.0.1:8000/api/v1"

def make_request(method, endpoint, payload=None, token=None):
    url = f"{BASE_URL}/{endpoint}"
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
        
    data = json.dumps(payload).encode("utf-8") if payload else None
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        response = urllib.request.urlopen(req)
        body = response.read().decode()
        print(f"[{method} {endpoint}] SUCCESS")
        return json.loads(body) if body else None
    except urllib.error.HTTPError as e:
        body = e.read().decode()
        print(f"[{method} {endpoint}] ERROR {e.code}: {body}")
        return None

def run_tests():
    print("=== STARTING END-TO-END TESTS ===")
    timestamp = int(time.time())
    
    # 1. AUTHENTICATION
    print("\n--- AUTHENTICATION ---")
    rider_email = f"rider_{timestamp}@test.com"
    driver_email = f"driver_{timestamp}@test.com"
    pwd = "Password123!"

    print("Creating Rider...")
    rider_signup = make_request("POST", "auth/signup", {
        "email": rider_email, "first_name": "Rider", "last_name": "Test", 
        "phone_number": f"111{timestamp}"[-10:], "password": pwd
    })
    
    print("Logging in Rider...")
    rider_login = make_request("POST", "auth/login", {"email": rider_email, "password": pwd})
    rider_token = rider_login["access_token"] if rider_login else None

    print("Creating Driver...")
    driver_signup = make_request("POST", "auth/signup", {
        "email": driver_email, "first_name": "Driver", "last_name": "Test", 
        "phone_number": f"222{timestamp}"[-10:], "password": pwd
    })
    
    print("Logging in Driver...")
    driver_login = make_request("POST", "auth/login", {"email": driver_email, "password": pwd})
    driver_token = driver_login["access_token"] if driver_login else None

    if not rider_token or not driver_token:
        print("Setup failed. Exiting.")
        return

    # 1b. PUSH TOKENS
    print("\n--- PUSH TOKEN ---")
    print("Registering Rider Push Token...")
    make_request("PUT", "auth/push-token", {
        "push_token": "ExponentPushToken[test-rider-token]"
    }, rider_token)

    print("Registering Driver Push Token...")
    make_request("PUT", "auth/push-token", {
        "push_token": "ExponentPushToken[test-driver-token]"
    }, driver_token)

    # 2. DRIVER
    print("\n--- DRIVER ENDPOINTS ---")
    print("Register Driver Profile...")
    make_request("POST", "driver/register", {
        "driver_license_number": f"DL{timestamp}",
        "vehicle": {
            "make": "Toyota", "model": "Camry", 
            "year": 2020, "license_plate": f"XYZ{timestamp}"[-7:],
            "color": "Silver"
        }
    }, driver_token)
    
    print("Driver Go Online...")
    make_request("POST", "driver/online", None, driver_token)
    
    print("Driver Update Location...")
    make_request("POST", "driver/location", {
        "latitude": 37.7749, "longitude": -122.4194
    }, driver_token)

    # 3. RIDE
    print("\n--- RIDE ENDPOINTS ---")
    print("Requesting Ride...")
    ride_res = make_request("POST", "ride/request", {
        "pickup_location": {
            "latitude": 37.7749, "longitude": -122.4194, "address": "123 Base St"
        },
        "dropoff_location": {
            "latitude": 37.8044, "longitude": -122.2712, "address": "456 Target St"
        }
    }, rider_token)

    ride_id = ride_res["id"] if ride_res else None

    if ride_id:
        print("Accepting Ride...")
        make_request("POST", f"ride/accept/{ride_id}", None, driver_token)
        
        print("Starting Ride...")
        make_request("POST", f"ride/start/{ride_id}", None, driver_token)
        
        print("Driver Get Rides...")
        make_request("GET", "driver/rides", None, driver_token)
        
        print("Completing Ride...")
        make_request("POST", f"ride/complete/{ride_id}", {
            "actual_fare": 25.50,
            "actual_dropoff_location": {
                "latitude": 37.8044, "longitude": -122.2712, "address": "456 Target St"
            }
        }, driver_token)

        # 4. PAYMENT (Stripe)
        print("\n--- PAYMENT ENDPOINTS ---")
        print("Creating Stripe PaymentIntent...")
        intent_res = make_request("POST", "payment/create-intent", {
            "ride_id": ride_id, "amount": 20.50, "payment_method": "card"
        }, rider_token)

        if intent_res and intent_res.get("payment_intent_id"):
            print(f"  PaymentIntent ID: {intent_res['payment_intent_id']}")
            print("Confirming Payment...")
            make_request("POST", f"payment/confirm/{intent_res['payment_intent_id']}", None, rider_token)

        print("Processing Cash Payment (legacy)...")
        make_request("POST", "payment/process", {
            "ride_id": ride_id, "amount": 20.50, "payment_method": "cash"
        }, rider_token)

    # 5. RIDER
    print("\n--- RIDER ENDPOINTS ---")
    print("Get Rider History...")
    make_request("GET", "rider/history", None, rider_token)
    
    print("Driver Go Offline...")
    make_request("POST", "driver/offline", None, driver_token)

    print("\n=== END-TO-END TESTS COMPLETED ===")

if __name__ == "__main__":
    run_tests()
