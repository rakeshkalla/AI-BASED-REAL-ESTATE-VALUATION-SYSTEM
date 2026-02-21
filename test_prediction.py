#!/usr/bin/env python3
"""
Test script for AI Price Prediction API
This script tests the backend API functionality
"""

import sys
import os
import json
import time
import subprocess
import requests
from pathlib import Path

# Add PricePrediction directory to path
sys.path.append('PricePrediction')

def test_model_loading():
    """Test if model and preprocessor can be loaded"""
    print("🧪 Testing model loading...")
    
    try:
        from utils import DataPreprocessor
        import joblib
        
        # Load model
        model = joblib.load('PricePrediction/best_model.pkl')
        print(f"✅ Model loaded successfully: {type(model).__name__}")
        
        # Load preprocessor
        preprocessor = DataPreprocessor()
        preprocessor.load('PricePrediction/preprocessor.pkl')
        print(f"✅ Preprocessor loaded successfully")
        
        return True
        
    except Exception as e:
        print(f"❌ Model loading failed: {e}")
        return False

def test_prediction_logic():
    """Test prediction logic without API"""
    print("🧪 Testing prediction logic...")
    
    try:
        from utils import DataPreprocessor, preprocess_input_data
        import joblib
        
        # Load model and preprocessor
        model = joblib.load('PricePrediction/best_model.pkl')
        preprocessor = DataPreprocessor()
        preprocessor.load('PricePrediction/preprocessor.pkl')
        
        # Test data
        test_data = {
            'locality': 'Bandra',
            'city': 'mumbai',
            'property_type': 'apartment',
            'bedroom_num': 2,
            'bathroom_num': 2,
            'balcony_num': 0,
            'furnished': 'unfurnished',
            'age': 5,
            'total_floors': 1,
            'latitude': 19.0760,
            'longitude': 72.8777,
            'area': 1200
        }
        
        # Preprocess data
        df = preprocess_input_data(test_data)
        X_scaled = preprocessor.transform(df)
        
        # Make prediction
        predicted_price = model.predict(X_scaled)[0]
        
        print(f"✅ Prediction successful: ₹{predicted_price:,.2f}")
        
        return True
        
    except Exception as e:
        print(f"❌ Prediction logic failed: {e}")
        return False

def start_backend_server():
    """Start the backend server"""
    print("🚀 Starting backend server...")
    
    try:
        # Start server in background
        process = subprocess.Popen([
            sys.executable, 'PricePrediction/predict_api.py'
        ], stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        
        # Wait for server to start
        time.sleep(5)
        
        return process
        
    except Exception as e:
        print(f"❌ Failed to start server: {e}")
        return None

def test_api_endpoints():
    """Test API endpoints"""
    print("🧪 Testing API endpoints...")
    
    base_url = "http://localhost:8000"
    
    # Test health endpoint
    try:
        response = requests.get(f"{base_url}/health", timeout=5)
        if response.status_code == 200:
            print("✅ Health endpoint working")
        else:
            print(f"❌ Health endpoint failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Health endpoint error: {e}")
        return False
    
    # Test prediction endpoint
    try:
        test_data = {
            "locality": "Bandra",
            "city": "mumbai",
            "property_type": "apartment",
            "bedroom_num": 2,
            "bathroom_num": 2,
            "balcony_num": 0,
            "furnished": "unfurnished",
            "age": 5,
            "total_floors": 1,
            "latitude": 19.0760,
            "longitude": 72.8777,
            "area": 1200
        }
        
        response = requests.post(
            f"{base_url}/predict",
            json=test_data,
            timeout=10
        )
        
        if response.status_code == 200:
            result = response.json()
            print(f"✅ Prediction endpoint working")
            print(f"   Predicted Price: ₹{result['predicted_price']:,.2f}")
            print(f"   Confidence: {result['confidence_score']:.2%}")
            return True
        else:
            print(f"❌ Prediction endpoint failed: {response.status_code}")
            print(f"   Response: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Prediction endpoint error: {e}")
        return False

def test_frontend_files():
    """Test if frontend files exist and are valid"""
    print("🧪 Testing frontend files...")
    
    required_files = [
        'ai-price-prediction.html',
        'ai-prediction.css',
        'ai-prediction.js'
    ]
    
    all_exist = True
    for file in required_files:
        if os.path.exists(file):
            print(f"✅ {file} exists")
        else:
            print(f"❌ {file} missing")
            all_exist = False
    
    return all_exist

def main():
    """Main test function"""
    print("🧪 AI Price Prediction - Integration Test")
    print("=" * 50)
    
    # Change to project directory
    os.chdir(Path(__file__).parent)
    
    # Test 1: Model loading
    if not test_model_loading():
        print("❌ Model loading test failed. Stopping tests.")
        return False
    
    # Test 2: Prediction logic
    if not test_prediction_logic():
        print("❌ Prediction logic test failed. Stopping tests.")
        return False
    
    # Test 3: Frontend files
    if not test_frontend_files():
        print("❌ Frontend files test failed. Stopping tests.")
        return False
    
    # Test 4: Start server and test API
    server_process = start_backend_server()
    if not server_process:
        print("❌ Server startup failed. Stopping tests.")
        return False
    
    try:
        # Test API endpoints
        api_working = test_api_endpoints()
        
        if api_working:
            print("\n🎉 All tests passed!")
            print("✅ Backend API is working correctly")
            print("✅ Frontend files are ready")
            print("✅ AI Price Prediction feature is ready to use")
            print("\n📝 Next steps:")
            print("1. Open ai-price-prediction.html in your browser")
            print("2. Make sure the backend server is running on http://localhost:8000")
            print("3. Test the prediction form")
        else:
            print("❌ API tests failed")
            
    finally:
        # Stop server
        if server_process:
            server_process.terminate()
            server_process.wait()
            print("🛑 Server stopped")

if __name__ == "__main__":
    main()
