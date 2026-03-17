from pydantic import BaseModel

class PricingFactors(BaseModel):
    base_fare: float = 25.0
    cost_per_km: float = 12.0
    cost_per_minute: float = 2.0
    surge_multiplier: float = 1.0

def calculate_estimated_fare(distance_km: float, duration_mins: float, factors: PricingFactors = PricingFactors()) -> float:
    """
    Calculate the estimated price for a ride.
    Fare = (Base Fare + (Cost per km * Distance) + (Cost per minute * Duration)) * Surge
    """
    fare = factors.base_fare + (factors.cost_per_km * distance_km) + (factors.cost_per_minute * duration_mins)
    total_fare = fare * factors.surge_multiplier
    
    # Round to 2 decimal places
    return round(total_fare, 2)
