import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

class TestHealthEndpoints:
    def test_root(self):
        response = client.get("/")
        assert response.status_code == 200
        assert response.json() == {"message": "Welcome to the Uber Clone API"}

    def test_health_check(self):
        response = client.get("/health")
        assert response.status_code == 200
        assert response.json() == {"status": "healthy"}

class TestAuthEndpoints:
    def test_signup_missing_fields(self):
        """Test signup with incomplete data returns 422"""
        response = client.post("/api/v1/auth/signup", json={"email": "test@test.com"})
        assert response.status_code == 422

    def test_login_missing_fields(self):
        """Test login with incomplete data returns 422"""
        response = client.post("/api/v1/auth/login", json={})
        assert response.status_code == 422

class TestProtectedEndpoints:
    def test_rider_history_no_auth(self):
        """Protected endpoint should return 401 without token"""
        response = client.get("/api/v1/rider/history")
        assert response.status_code == 401

    def test_driver_online_no_auth(self):
        """Protected endpoint should return 401 without token"""
        response = client.post("/api/v1/driver/online")
        assert response.status_code == 401

    def test_ride_request_no_auth(self):
        """Protected endpoint should return 401 without token"""
        response = client.post("/api/v1/ride/request", json={})
        assert response.status_code == 401

    def test_payment_process_no_auth(self):
        """Protected endpoint should return 401 without token"""
        response = client.post("/api/v1/payment/process", json={})
        assert response.status_code == 401
