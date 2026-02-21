#!/usr/bin/env python3
"""
Bzzin Backend API Edge Case Tests
Tests specific behaviors mentioned in the review request.
"""

import requests
import json
from datetime import datetime

BASE_URL = "https://nearby-connect-31.preview.emergentagent.com/api"

class BzzinEdgeCaseTester:
    def __init__(self):
        self.base_url = BASE_URL
        self.test_phone_1 = "+15559998888"
        self.test_phone_2 = "+15557776666"
        self.dev_otp = "123456"
        
    def log(self, message):
        print(f"[{datetime.now().strftime('%H:%M:%S')}] {message}")
    
    def test_dev_otp_always_works(self):
        """Verify that dev OTP '123456' always works"""
        self.log("Testing that dev OTP '123456' always works...")
        try:
            # Send OTP first
            requests.post(f"{self.base_url}/auth/send-otp", json={"phone": self.test_phone_1})
            
            # Try to verify with dev OTP
            response = requests.post(
                f"{self.base_url}/auth/verify-otp",
                json={"phone": self.test_phone_1, "code": self.dev_otp}
            )
            
            if response.status_code == 200:
                data = response.json()
                if "token" in data:
                    self.log("✅ Dev OTP always works - verified successfully")
                    return True, data["token"], data["user"]["id"]
                else:
                    self.log(f"❌ Dev OTP test failed - no token in response: {data}")
                    return False, None, None
            else:
                self.log(f"❌ Dev OTP test failed - status: {response.status_code}")
                return False, None, None
                
        except Exception as e:
            self.log(f"❌ Dev OTP test failed - error: {str(e)}")
            return False, None, None
    
    def test_new_user_flag(self):
        """Test that new users get isNewUser: true"""
        self.log("Testing new user isNewUser flag...")
        try:
            # Use a different phone number that shouldn't exist
            new_phone = f"+155599988{datetime.now().strftime('%H%M%S')}"
            
            # Send OTP
            requests.post(f"{self.base_url}/auth/send-otp", json={"phone": new_phone})
            
            # Verify OTP for new user
            response = requests.post(
                f"{self.base_url}/auth/verify-otp",
                json={"phone": new_phone, "code": self.dev_otp}
            )
            
            if response.status_code == 200:
                data = response.json()
                if data.get("isNewUser") is True:
                    self.log("✅ New user flag test passed - isNewUser: true for new user")
                    return True
                else:
                    self.log(f"❌ New user flag test failed - isNewUser: {data.get('isNewUser')}")
                    return False
            else:
                self.log(f"❌ New user flag test failed - status: {response.status_code}")
                return False
                
        except Exception as e:
            self.log(f"❌ New user flag test failed - error: {str(e)}")
            return False
    
    def test_existing_user_flag(self):
        """Test that existing users get isNewUser: false"""
        self.log("Testing existing user isNewUser flag...")
        try:
            # Use the same phone number again (should be existing now)
            response = requests.post(
                f"{self.base_url}/auth/verify-otp",
                json={"phone": self.test_phone_1, "code": self.dev_otp}
            )
            
            if response.status_code == 200:
                data = response.json()
                if data.get("isNewUser") is False:
                    self.log("✅ Existing user flag test passed - isNewUser: false for existing user")
                    return True, data["token"], data["user"]["id"]
                else:
                    self.log(f"❌ Existing user flag test failed - isNewUser: {data.get('isNewUser')}")
                    return False, None, None
            else:
                self.log(f"❌ Existing user flag test failed - status: {response.status_code}")
                return False, None, None
                
        except Exception as e:
            self.log(f"❌ Existing user flag test failed - error: {str(e)}")
            return False, None, None
    
    def test_user_can_update_own_profile(self, token, user_id):
        """Test that users can update their own profile"""
        self.log("Testing user can update own profile...")
        try:
            update_data = {
                "name": "Updated Name",
                "age": 30,
                "profession": "Updated Profession"
            }
            
            headers = {"Authorization": f"Bearer {token}"}
            response = requests.put(
                f"{self.base_url}/users/{user_id}",
                json=update_data,
                headers=headers
            )
            
            if response.status_code == 200:
                data = response.json()
                if (data.get("name") == "Updated Name" and 
                    data.get("age") == 30 and 
                    data.get("profession") == "Updated Profession"):
                    self.log("✅ User can update own profile test passed")
                    return True
                else:
                    self.log(f"❌ Profile update test failed - data not updated: {data}")
                    return False
            else:
                self.log(f"❌ Profile update test failed - status: {response.status_code}")
                return False
                
        except Exception as e:
            self.log(f"❌ Profile update test failed - error: {str(e)}")
            return False
    
    def test_user_cannot_update_others_profile(self, token, user_id):
        """Test that users cannot update other users' profiles"""
        self.log("Testing user cannot update others' profile...")
        try:
            # Try to update a different user ID (fake one)
            fake_user_id = "fake-user-id-12345"
            update_data = {"name": "Hacker Attempt"}
            
            headers = {"Authorization": f"Bearer {token}"}
            response = requests.put(
                f"{self.base_url}/users/{fake_user_id}",
                json=update_data,
                headers=headers
            )
            
            if response.status_code == 403:
                self.log("✅ Authorization test passed - cannot update others' profile")
                return True
            else:
                self.log(f"❌ Authorization test failed - should get 403, got: {response.status_code}")
                return False
                
        except Exception as e:
            self.log(f"❌ Authorization test failed - error: {str(e)}")
            return False
    
    def test_users_list_excludes_current_user(self, token, user_id):
        """Test that get users excludes the current user"""
        self.log("Testing users list excludes current user...")
        try:
            headers = {"Authorization": f"Bearer {token}"}
            response = requests.get(f"{self.base_url}/users", headers=headers)
            
            if response.status_code == 200:
                data = response.json()
                if "users" in data:
                    user_ids = [user.get("id") for user in data["users"]]
                    if user_id not in user_ids:
                        self.log(f"✅ Users list exclusion test passed - current user excluded from {len(data['users'])} users")
                        return True
                    else:
                        self.log("❌ Users list exclusion test failed - current user found in list")
                        return False
                else:
                    self.log(f"❌ Users list test failed - invalid response format: {data}")
                    return False
            else:
                self.log(f"❌ Users list test failed - status: {response.status_code}")
                return False
                
        except Exception as e:
            self.log(f"❌ Users list test failed - error: {str(e)}")
            return False
    
    def run_edge_case_tests(self):
        """Run all edge case tests"""
        self.log(f"Starting Bzzin API edge case tests against {self.base_url}")
        self.log("="*60)
        
        results = {}
        token = None
        user_id = None
        
        # Test 1: Dev OTP always works
        results['dev_otp_works'], token, user_id = self.test_dev_otp_always_works()
        
        # Test 2: New user flag
        results['new_user_flag'] = self.test_new_user_flag()
        
        # Test 3: Existing user flag  
        results['existing_user_flag'], token, user_id = self.test_existing_user_flag()
        
        if token and user_id:
            # Test 4: User can update own profile
            results['update_own_profile'] = self.test_user_can_update_own_profile(token, user_id)
            
            # Test 5: User cannot update others' profiles
            results['cannot_update_others'] = self.test_user_cannot_update_others_profile(token, user_id)
            
            # Test 6: Users list excludes current user
            results['users_list_exclusion'] = self.test_users_list_excludes_current_user(token, user_id)
        else:
            self.log("⚠️ Skipping auth-dependent tests - no valid token/user_id")
            results['update_own_profile'] = False
            results['cannot_update_others'] = False
            results['users_list_exclusion'] = False
        
        self.log("="*60)
        self.log("EDGE CASE TEST SUMMARY:")
        
        passed = 0
        total = len(results)
        
        for test_name, result in results.items():
            status = "✅ PASS" if result else "❌ FAIL"
            self.log(f"  {test_name:<25} {status}")
            if result:
                passed += 1
        
        self.log(f"\nOverall: {passed}/{total} edge case tests passed")
        
        if passed == total:
            self.log("🎉 All edge case tests passed!")
            return True
        else:
            self.log("⚠️ Some edge case tests failed.")
            return False


if __name__ == "__main__":
    tester = BzzinEdgeCaseTester()
    success = tester.run_edge_case_tests()
    exit(0 if success else 1)