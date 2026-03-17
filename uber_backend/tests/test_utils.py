import pytest
from app.utils.geo_utils import calculate_haversine_distance
from app.utils.fare_calculator import calculate_estimated_fare, PricingFactors

class TestHaversineDistance:
    def test_same_point(self):
        dist = calculate_haversine_distance(0, 0, 0, 0)
        assert dist == 0.0

    def test_known_distance(self):
        """Test distance between New York and Los Angeles (approx 3940 km)"""
        dist = calculate_haversine_distance(40.7128, -74.0060, 34.0522, -118.2437)
        assert 3900 < dist < 4000

    def test_short_distance(self):
        """Two nearby points"""
        dist = calculate_haversine_distance(28.6139, 77.2090, 28.6145, 77.2095)
        assert dist < 1  # should be less than 1 km

class TestFareCalculator:
    def test_base_fare(self):
        fare = calculate_estimated_fare(0, 0)
        assert fare == 5.0  # just base fare

    def test_distance_fare(self):
        fare = calculate_estimated_fare(10, 0)
        # 5.0 + (1.2 * 10) + (0.5 * 0) = 17.0
        assert fare == 17.0

    def test_full_fare(self):
        fare = calculate_estimated_fare(10, 20)
        # 5.0 + (1.2 * 10) + (0.5 * 20) = 5 + 12 + 10 = 27.0
        assert fare == 27.0

    def test_surge_pricing(self):
        factors = PricingFactors(surge_multiplier=2.0)
        fare = calculate_estimated_fare(10, 20, factors)
        # (5.0 + 12 + 10) * 2.0 = 54.0
        assert fare == 54.0
