# Uber-like Taxi Application Backend

A scalable, real-time backend API for an Uber-like taxi booking application built with Python, FastAPI, Supabase, and Redis.

## Features
- **Clean Architecture:** Modular structure dividing logic into api, services, repositories, and models.
- **Real-Time Tracking & Events:** WebSocket integration leveraging Redis Pub/Sub for driver location updates and ride event broadcasting.
- **Fast Geospatial Queries:** Redis `GEOSearch` API for discovering nearby drivers instantly.
- **Dynamic Pricing:** Integrates with Google Maps API and Haversine formula fallback for route distance and duration calculations.
- **Authentication:** Supabase Auth for Riders and Drivers via JWTs.
- **Security & Reliability:** Custom exception handling, structured Pydantic schemas, Rate Limiting, and CORS setup.

## Prerequisites
- Python 3.11+
- Redis Server
- Supabase Project (PostgreSQL + Auth)
- Google Maps API Key

## Local Setup

1. **Clone the repository**
2. **Setup virtual environment**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```
3. **Install Dependencies**
   ```bash
   pip install -r requirements.txt
   ```
4. **Environment Variables**
   Ensure your `.env` file is properly populated with your Supabase keys, Google Maps API key, JWT Secret, and Redis URL.
5. **Database Initialization**
   Run the SQL script located in `app/database/schema.sql` inside your Supabase SQL Editor to create the necessary tables and typing.
6. **Start the Development Server**
   ```bash
   uvicorn app.main:app --reload
   ```

## Docker Setup
Alternatively, you can run the application via Docker:
```bash
docker build -t uber-backend .
docker run -d -p 8000:8000 --env-file .env uber-backend
```

## API Documentation
Once the server is running, the interactive API documentation (Swagger UI) is available at:
`http://localhost:8000/docs`
