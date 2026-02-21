#!/usr/bin/env python3
"""
Test script for the recommendation system
"""

import requests
import json
import time

# API Configuration
API_BASE_URL = 'http://localhost:5000'

def test_health_check():
    """Test health check endpoint"""
    print("Testing health check...")
    try:
        response = requests.get(f"{API_BASE_URL}/health")
        data = response.json()
        print(f"✓ Health check: {data['message']}")
        print(f"  Data loaded: {data['data_loaded']}")
        return data['data_loaded']
    except Exception as e:
        print(f"✗ Health check failed: {e}")
        return False

def test_property_stats():
    """Test property statistics endpoint"""
    print("\nTesting property statistics...")
    try:
        response = requests.get(f"{API_BASE_URL}/property_stats")
        data = response.json()
        if data['status'] == 'ok':
            stats = data['stats']
            print(f"✓ Property stats loaded:")
            print(f"  Total properties: {stats['total_properties']:,}")
            print(f"  Price range: ₹{stats['price_range']['min']:,} - ₹{stats['price_range']['max']:,}")
            print(f"  Average price: ₹{stats['price_range']['avg']:,}")
            print(f"  Localities: {stats['locality_count']}")
            return True
        else:
            print(f"✗ Property stats failed: {data['message']}")
            return False
    except Exception as e:
        print(f"✗ Property stats failed: {e}")
        return False

def test_localities():
    """Test localities endpoint"""
    print("\nTesting localities...")
    try:
        response = requests.get(f"{API_BASE_URL}/localities")
        data = response.json()
        if data['status'] == 'ok':
            localities = data['localities']
            print(f"✓ Loaded {len(localities)} localities")
            print(f"  Sample localities: {[loc['name'] for loc in localities[:3]]}")
            return True
        else:
            print(f"✗ Localities failed: {data['message']}")
            return False
    except Exception as e:
        print(f"✗ Localities failed: {e}")
        return False

def test_budget_recommendations():
    """Test budget-based recommendations"""
    print("\nTesting budget recommendations...")
    try:
        payload = {
            "min_budget": 5000000,
            "max_budget": 15000000,
            "max_results": 5
        }
        response = requests.post(f"{API_BASE_URL}/budget_recommendations", json=payload)
        data = response.json()
        if data['status'] == 'ok':
            recommendations = data['recommendations']
            print(f"✓ Found {len(recommendations)} budget recommendations")
            for i, prop in enumerate(recommendations[:3], 1):
                print(f"  {i}. {prop['title']} - ₹{prop['price']:,}")
            return True
        else:
            print(f"✗ Budget recommendations failed: {data['message']}")
            return False
    except Exception as e:
        print(f"✗ Budget recommendations failed: {e}")
        return False

def test_location_recommendations():
    """Test location-based recommendations"""
    print("\nTesting location recommendations...")
    try:
        payload = {
            "latitude": 19.0760,
            "longitude": 72.8777,
            "radius_km": 10,
            "max_results": 5
        }
        response = requests.post(f"{API_BASE_URL}/location_recommendations", json=payload)
        data = response.json()
        if data['status'] == 'ok':
            recommendations = data['recommendations']
            print(f"✓ Found {len(recommendations)} location recommendations")
            for i, prop in enumerate(recommendations[:3], 1):
                print(f"  {i}. {prop['title']} - {prop.get('distance_km', 'N/A')}km away")
            return True
        else:
            print(f"✗ Location recommendations failed: {data['message']}")
            return False
    except Exception as e:
        print(f"✗ Location recommendations failed: {e}")
        return False

def test_hybrid_recommendations():
    """Test hybrid recommendations"""
    print("\nTesting hybrid recommendations...")
    try:
        payload = {
            "budget_min": 3000000,
            "budget_max": 20000000,
            "bedrooms": 2,
            "bathrooms": 2,
            "workplace_lat": 19.0760,
            "workplace_lon": 72.8777,
            "max_commute_km": 15
        }
        response = requests.post(f"{API_BASE_URL}/recommend_properties", json=payload)
        data = response.json()
        if data['status'] == 'ok':
            recommendations = data['recommendations']
            print(f"✓ Found {len(recommendations)} hybrid recommendations")
            for i, prop in enumerate(recommendations[:3], 1):
                score = prop.get('score', 0)
                print(f"  {i}. {prop['title']} - Score: {score:.2f}")
            return True
        else:
            print(f"✗ Hybrid recommendations failed: {data['message']}")
            return False
    except Exception as e:
        print(f"✗ Hybrid recommendations failed: {e}")
        return False

def test_property_details():
    """Test property details endpoint"""
    print("\nTesting property details...")
    try:
        # First get a property ID from recommendations
        payload = {"min_budget": 0, "max_budget": 100000000, "max_results": 1}
        response = requests.post(f"{API_BASE_URL}/budget_recommendations", json=payload)
        data = response.json()
        
        if data['status'] == 'ok' and data['recommendations']:
            property_id = data['recommendations'][0]['property_id']
            
            # Get property details
            response = requests.get(f"{API_BASE_URL}/property_details/{property_id}")
            data = response.json()
            
            if data['status'] == 'ok':
                property_data = data['property']
                print(f"✓ Property details loaded:")
                print(f"  Title: {property_data['title']}")
                print(f"  Price: ₹{property_data['price']:,}")
                print(f"  Area: {property_data['area']} sq ft")
                print(f"  Bedrooms: {property_data['bedroom_num']}")
                return True
            else:
                print(f"✗ Property details failed: {data['message']}")
                return False
        else:
            print("✗ No properties available for details test")
            return False
    except Exception as e:
        print(f"✗ Property details failed: {e}")
        return False

def test_similar_properties():
    """Test similar properties endpoint"""
    print("\nTesting similar properties...")
    try:
        # First get a property ID from recommendations
        payload = {"min_budget": 0, "max_budget": 100000000, "max_results": 1}
        response = requests.post(f"{API_BASE_URL}/budget_recommendations", json=payload)
        data = response.json()
        
        if data['status'] == 'ok' and data['recommendations']:
            property_id = data['recommendations'][0]['property_id']
            
            # Get similar properties
            payload = {"property_id": property_id, "top_k": 3}
            response = requests.post(f"{API_BASE_URL}/similar_properties", json=payload)
            data = response.json()
            
            if data['status'] == 'ok':
                similar_properties = data['similar_properties']
                print(f"✓ Found {len(similar_properties)} similar properties")
                for i, prop in enumerate(similar_properties[:3], 1):
                    print(f"  {i}. {prop['title']} - ₹{prop['price']:,}")
                return True
            else:
                print(f"✗ Similar properties failed: {data['message']}")
                return False
        else:
            print("✗ No properties available for similar test")
            return False
    except Exception as e:
        print(f"✗ Similar properties failed: {e}")
        return False

def main():
    """Run all tests"""
    print("=" * 60)
    print("RECOMMENDATION SYSTEM TEST SUITE")
    print("=" * 60)
    
    # Check if server is running
    print("Checking if recommendation server is running...")
    try:
        response = requests.get(f"{API_BASE_URL}/health", timeout=5)
        print("✓ Server is running")
    except Exception as e:
        print(f"✗ Server is not running: {e}")
        print("Please start the server with: cd personalized_recommendations && python app.py")
        return
    
    # Run tests
    tests = [
        test_health_check,
        test_property_stats,
        test_localities,
        test_budget_recommendations,
        test_location_recommendations,
        test_hybrid_recommendations,
        test_property_details,
        test_similar_properties
    ]
    
    passed = 0
    total = len(tests)
    
    for test in tests:
        try:
            if test():
                passed += 1
        except Exception as e:
            print(f"✗ Test failed with exception: {e}")
    
    print("\n" + "=" * 60)
    print(f"TEST RESULTS: {passed}/{total} tests passed")
    print("=" * 60)
    
    if passed == total:
        print("🎉 All tests passed! The recommendation system is working correctly.")
    else:
        print("⚠️  Some tests failed. Please check the server logs and configuration.")

if __name__ == "__main__":
    main()
