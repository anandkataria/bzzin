#!/usr/bin/env python3
"""
Bzzin Backend API Test Suite
Tests all backend endpoints with realistic data and authentication flow.
"""

import requests
import json
from datetime import datetime

# Base URL from frontend environment
BASE_URL = "https://nearby-connect-31.preview.emergentagent.com/api"

class BzzinAPITester:
    def __init__(self):
        self.base_url = BASE_URL
        self.auth_token = None
        self.user_id = None
        self.test_phone = "+15559998888"
        self.dev_otp = "123456"
        
    def log(self, message):
        print(f"[{datetime.now().strftime('%H:%M:%S')}] {message}")
    
    def test_health_check(self):
        """Test GET /api/health"""
        self.log("Testing health check endpoint...")
        try:
            response = requests.get(f"{self.base_url}/health", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get("status") == "ok":
                    self.log("✅ Health check passed")
                    return True
                else:
                    self.log(f"❌ Health check failed - unexpected response: {data}")
                    return False
            else:
                self.log(f"❌ Health check failed - status: {response.status_code}, body: {response.text}")
                return False
                
        except Exception as e:
            self.log(f"❌ Health check failed - error: {str(e)}")
            return False
    
    def test_send_otp(self):
        """Test POST /api/auth/send-otp"""
        self.log("Testing send OTP endpoint...")
        try:
            payload = {"phone": self.test_phone}
            response = requests.post(
                f"{self.base_url}/auth/send-otp", 
                json=payload,
                timeout=10
            )
            
            if response.status_code == 200:
                data = response.json()
                if "message" in data and data.get("otp") == self.dev_otp:
                    self.log("✅ Send OTP passed - dev OTP returned")
                    return True
                else:
                    self.log(f"❌ Send OTP failed - unexpected response: {data}")
                    return False
            else:
                self.log(f"❌ Send OTP failed - status: {response.status_code}, body: {response.text}")
                return False
                
        except Exception as e:
            self.log(f"❌ Send OTP failed - error: {str(e)}")
            return False
    
    def test_verify_otp(self):
        """Test POST /api/auth/verify-otp"""
        self.log("Testing verify OTP endpoint...")
        try:
            payload = {"phone": self.test_phone, "code": self.dev_otp}
            response = requests.post(
                f"{self.base_url}/auth/verify-otp", 
                json=payload,
                timeout=10
            )
            
            if response.status_code == 200:
                data = response.json()
                if "token" in data and "user" in data and "isNewUser" in data:
                    self.auth_token = data["token"]
                    self.user_id = data["user"]["id"]
                    self.log(f"✅ Verify OTP passed - token received, isNewUser: {data['isNewUser']}")
                    return True
                else:
                    self.log(f"❌ Verify OTP failed - missing fields in response: {data}")
                    return False
            else:
                self.log(f"❌ Verify OTP failed - status: {response.status_code}, body: {response.text}")
                return False
                
        except Exception as e:
            self.log(f"❌ Verify OTP failed - error: {str(e)}")
            return False
    
    def test_get_current_user(self):
        """Test GET /api/auth/me"""
        self.log("Testing get current user endpoint...")
        if not self.auth_token:
            self.log("❌ Cannot test get current user - no auth token available")
            return False
            
        try:
            headers = {"Authorization": f"Bearer {self.auth_token}"}
            response = requests.get(
                f"{self.base_url}/auth/me",
                headers=headers,
                timeout=10
            )
            
            if response.status_code == 200:
                data = response.json()
                if "id" in data and "phone" in data and data["phone"] == self.test_phone:
                    self.log("✅ Get current user passed - user data returned correctly")
                    return True
                else:
                    self.log(f"❌ Get current user failed - invalid user data: {data}")
                    return False
            else:
                self.log(f"❌ Get current user failed - status: {response.status_code}, body: {response.text}")
                return False
                
        except Exception as e:
            self.log(f"❌ Get current user failed - error: {str(e)}")
            return False
    
    def test_update_user(self):
        """Test PUT /api/users/{id}"""
        self.log("Testing update user endpoint...")
        if not self.auth_token or not self.user_id:
            self.log("❌ Cannot test update user - no auth token or user ID available")
            return False
            
        try:
            # Realistic user data for testing
            update_payload = {
                "name": "Sarah Johnson",
                "age": 28,
                "profession": "Software Engineer",
                "gender": "female",
                "bio": "Love exploring new places and trying different cuisines! Always up for a good conversation about tech, travel, or books.",
                "location": {
                    "address": "San Francisco, CA",
                    "coordinates": {"lat": 37.7749, "lng": -122.4194}
                },
                "interests": ["Technology", "Travel", "Photography", "Cooking", "Hiking"],
                "traits": ["Adventurous", "Creative", "Optimistic", "Curious"],
                "favourites": {
                    "food": ["Italian", "Japanese", "Mexican"],
                    "movie": ["Sci-Fi", "Comedy", "Documentary"],
                    "music": ["Indie Rock", "Jazz", "Electronic"],
                    "place": ["Mountains", "Coffee Shops", "Art Museums"]
                }
            }
            
            headers = {"Authorization": f"Bearer {self.auth_token}"}
            response = requests.put(
                f"{self.base_url}/users/{self.user_id}",
                json=update_payload,
                headers=headers,
                timeout=10
            )
            
            if response.status_code == 200:
                data = response.json()
                if (data.get("name") == update_payload["name"] and 
                    data.get("age") == update_payload["age"] and
                    data.get("profession") == update_payload["profession"]):
                    self.log("✅ Update user passed - profile updated successfully")
                    return True
                else:
                    self.log(f"❌ Update user failed - data not updated correctly: {data}")
                    return False
            else:
                self.log(f"❌ Update user failed - status: {response.status_code}, body: {response.text}")
                return False
                
        except Exception as e:
            self.log(f"❌ Update user failed - error: {str(e)}")
            return False
    
    def test_get_users_list(self):
        """Test GET /api/users"""
        self.log("Testing get users list endpoint...")
        if not self.auth_token:
            self.log("❌ Cannot test get users list - no auth token available")
            return False
            
        try:
            headers = {"Authorization": f"Bearer {self.auth_token}"}
            response = requests.get(
                f"{self.base_url}/users",
                headers=headers,
                timeout=10
            )
            
            if response.status_code == 200:
                data = response.json()
                if "users" in data and isinstance(data["users"], list):
                    # Check that current user is excluded from the list
                    user_ids = [user.get("id") for user in data["users"]]
                    if self.user_id not in user_ids:
                        self.log(f"✅ Get users list passed - returned {len(data['users'])} users, current user excluded")
                        return True
                    else:
                        self.log("❌ Get users list failed - current user not excluded from results")
                        return False
                else:
                    self.log(f"❌ Get users list failed - invalid response format: {data}")
                    return False
            else:
                self.log(f"❌ Get users list failed - status: {response.status_code}, body: {response.text}")
                return False
                
        except Exception as e:
            self.log(f"❌ Get users list failed - error: {str(e)}")
            return False
    
    def run_all_tests(self):
        """Run all API tests in sequence"""
        self.log(f"Starting Bzzin API tests against {self.base_url}")
        self.log("="*60)
        
        results = {}
        
        # Test 1: Health Check
        results['health_check'] = self.test_health_check()
        
        # Test 2: Send OTP
        results['send_otp'] = self.test_send_otp()
        
        # Test 3: Verify OTP (required for subsequent tests)
        results['verify_otp'] = self.test_verify_otp()
        
        # Test 4: Get Current User (requires auth)
        results['get_current_user'] = self.test_get_current_user()
        
        # Test 5: Update User (requires auth)
        results['update_user'] = self.test_update_user()
        
        # Test 6: Get Users List (requires auth)
        results['get_users_list'] = self.test_get_users_list()
        
        self.log("="*60)
        self.log("TEST SUMMARY:")
        
        passed = 0
        total = len(results)
        
        for test_name, result in results.items():
            status = "✅ PASS" if result else "❌ FAIL"
            self.log(f"  {test_name:<20} {status}")
            if result:
                passed += 1
        
        self.log(f"\nOverall: {passed}/{total} tests passed")
        
        if passed == total:
            self.log("🎉 All tests passed! Backend API is working correctly.")
            return True
        else:
            self.log("⚠️  Some tests failed. Check logs above for details.")
            return False


if __name__ == "__main__":
    tester = BzzinAPITester()
    success = tester.run_all_tests()
    exit(0 if success else 1)