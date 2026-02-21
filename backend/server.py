from fastapi import FastAPI, APIRouter, HTTPException, Depends, Header
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timedelta
import hashlib
import secrets
import base64

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'bzzin')]

# Create the main app
app = FastAPI(title="Bzzin API")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# DEV OTP for testing (in production, use real SMS)
DEV_OTP = "123456"

# ============== Pydantic Models ==============

class Location(BaseModel):
    address: str = ""
    coordinates: Optional[Dict[str, float]] = None  # {"lat": 0.0, "lng": 0.0}

class Favourites(BaseModel):
    food: List[str] = []
    movie: List[str] = []
    music: List[str] = []
    place: List[str] = []

class UserBase(BaseModel):
    name: str = ""
    phone: str
    age: Optional[int] = None
    profession: Optional[str] = None
    gender: Optional[str] = None
    location: Optional[Location] = None
    bio: Optional[str] = None
    photos: List[str] = []  # Base64 encoded images
    avatar: Optional[str] = None  # Main profile photo (first from photos or separate)
    interests: List[str] = []
    traits: List[str] = []
    favourites: Optional[Favourites] = None

class UserCreate(BaseModel):
    phone: str

class UserUpdate(BaseModel):
    name: Optional[str] = None
    age: Optional[int] = None
    profession: Optional[str] = None
    gender: Optional[str] = None
    location: Optional[Location] = None
    bio: Optional[str] = None
    photos: Optional[List[str]] = None
    avatar: Optional[str] = None
    interests: Optional[List[str]] = None
    traits: Optional[List[str]] = None
    favourites: Optional[Favourites] = None

class UserResponse(BaseModel):
    id: str
    name: str = ""
    phone: str
    age: Optional[int] = None
    profession: Optional[str] = None
    gender: Optional[str] = None
    location: Optional[Location] = None
    bio: Optional[str] = None
    photos: List[str] = []
    avatar: Optional[str] = None
    interests: List[str] = []
    traits: List[str] = []
    favourites: Optional[Favourites] = None
    createdAt: Optional[datetime] = None
    distance: Optional[float] = None

class SendOtpRequest(BaseModel):
    phone: str

class SendOtpResponse(BaseModel):
    message: str
    otp: Optional[str] = None  # Only returned in dev mode

class VerifyOtpRequest(BaseModel):
    phone: str
    code: str

class VerifyOtpResponse(BaseModel):
    token: str
    user: UserResponse
    isNewUser: bool

class UsersListResponse(BaseModel):
    users: List[UserResponse]

# ============== Helper Functions ==============

def generate_token(user_id: str) -> str:
    """Generate a simple token (in production use JWT)"""
    timestamp = datetime.utcnow().isoformat()
    data = f"{user_id}:{timestamp}:{secrets.token_hex(16)}"
    return base64.b64encode(data.encode()).decode()

def decode_token(token: str) -> Optional[str]:
    """Decode token and return user_id"""
    try:
        decoded = base64.b64decode(token.encode()).decode()
        parts = decoded.split(":")
        return parts[0] if parts else None
    except Exception:
        return None

async def get_current_user(authorization: Optional[str] = Header(None)) -> UserResponse:
    """Dependency to get current authenticated user"""
    if not authorization:
        raise HTTPException(status_code=401, detail="Authorization header required")
    
    # Extract token from "Bearer <token>"
    parts = authorization.split(" ")
    if len(parts) != 2 or parts[0].lower() != "bearer":
        raise HTTPException(status_code=401, detail="Invalid authorization format")
    
    token = parts[1]
    user_id = decode_token(token)
    
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user = await db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    
    return user_to_response(user)

def user_to_response(user: dict) -> UserResponse:
    """Convert MongoDB user document to UserResponse"""
    return UserResponse(
        id=user.get("id", ""),
        name=user.get("name", ""),
        phone=user.get("phone", ""),
        age=user.get("age"),
        profession=user.get("profession"),
        gender=user.get("gender"),
        location=Location(**user["location"]) if user.get("location") else None,
        bio=user.get("bio"),
        photos=user.get("photos", []),
        avatar=user.get("avatar"),
        interests=user.get("interests", []),
        traits=user.get("traits", []),
        favourites=Favourites(**user["favourites"]) if user.get("favourites") else None,
        createdAt=user.get("createdAt"),
        distance=user.get("distance")
    )

def calculate_distance(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    """Calculate distance between two points in km (simplified)"""
    from math import radians, sin, cos, sqrt, atan2
    R = 6371  # Earth's radius in km
    
    dlat = radians(lat2 - lat1)
    dlng = radians(lng2 - lng1)
    a = sin(dlat/2)**2 + cos(radians(lat1)) * cos(radians(lat2)) * sin(dlng/2)**2
    c = 2 * atan2(sqrt(a), sqrt(1-a))
    return R * c

# ============== Auth Routes ==============

@api_router.post("/auth/send-otp", response_model=SendOtpResponse)
async def send_otp(request: SendOtpRequest):
    """Send OTP to phone number"""
    phone = request.phone.strip()
    
    # Validate phone format (E.164)
    if not phone.startswith("+") or len(phone) < 10:
        raise HTTPException(status_code=400, detail="Please enter a valid phone number in E.164 format (e.g., +1234567890)")
    
    # Store OTP request (for tracking)
    await db.otp_requests.insert_one({
        "phone": phone,
        "otp": DEV_OTP,  # In production, generate random OTP
        "createdAt": datetime.utcnow(),
        "expiresAt": datetime.utcnow() + timedelta(minutes=5)
    })
    
    logger.info(f"OTP sent to {phone}")
    
    # In dev mode, return the OTP for testing
    return SendOtpResponse(
        message="OTP sent successfully",
        otp=DEV_OTP  # Remove this in production
    )

@api_router.post("/auth/verify-otp", response_model=VerifyOtpResponse)
async def verify_otp(request: VerifyOtpRequest):
    """Verify OTP and return token"""
    phone = request.phone.strip()
    code = request.code.strip()
    
    # Validate OTP (dev mode accepts DEV_OTP)
    if code != DEV_OTP:
        # Check database for valid OTP
        otp_record = await db.otp_requests.find_one({
            "phone": phone,
            "otp": code,
            "expiresAt": {"$gt": datetime.utcnow()}
        })
        if not otp_record:
            raise HTTPException(status_code=400, detail="Invalid or expired OTP")
    
    # Check if user exists
    existing_user = await db.users.find_one({"phone": phone})
    is_new_user = existing_user is None
    
    if is_new_user:
        # Create new user
        user_id = str(uuid.uuid4())
        new_user = {
            "id": user_id,
            "phone": phone,
            "name": "",
            "age": None,
            "profession": None,
            "gender": None,
            "location": None,
            "bio": None,
            "photos": [],
            "avatar": None,
            "interests": [],
            "traits": [],
            "favourites": None,
            "createdAt": datetime.utcnow()
        }
        await db.users.insert_one(new_user)
        user = new_user
    else:
        user = existing_user
    
    # Generate token
    token = generate_token(user["id"])
    
    # Store token
    await db.tokens.insert_one({
        "token": token,
        "userId": user["id"],
        "createdAt": datetime.utcnow()
    })
    
    # Clean up used OTP
    await db.otp_requests.delete_many({"phone": phone})
    
    return VerifyOtpResponse(
        token=token,
        user=user_to_response(user),
        isNewUser=is_new_user
    )

@api_router.get("/auth/me", response_model=UserResponse)
async def get_me(current_user: UserResponse = Depends(get_current_user)):
    """Get current authenticated user"""
    return current_user

# ============== Users Routes ==============

@api_router.get("/users", response_model=UsersListResponse)
async def get_users(
    lat: Optional[float] = None,
    lng: Optional[float] = None,
    radius: float = 50,  # km
    current_user: UserResponse = Depends(get_current_user)
):
    """Get list of users (excluding current user)"""
    # Query all users except current user
    users_cursor = db.users.find({"id": {"$ne": current_user.id}})
    users = await users_cursor.to_list(100)
    
    result = []
    for user in users:
        user_resp = user_to_response(user)
        
        # Calculate distance if coordinates provided
        if lat is not None and lng is not None:
            user_loc = user.get("location")
            if user_loc and user_loc.get("coordinates"):
                user_coords = user_loc["coordinates"]
                if user_coords.get("lat") and user_coords.get("lng"):
                    distance = calculate_distance(lat, lng, user_coords["lat"], user_coords["lng"])
                    if distance <= radius:
                        user_resp.distance = round(distance, 1)
                        result.append(user_resp)
                else:
                    result.append(user_resp)
            else:
                result.append(user_resp)
        else:
            result.append(user_resp)
    
    return UsersListResponse(users=result)

@api_router.get("/users/{user_id}", response_model=UserResponse)
async def get_user(
    user_id: str,
    current_user: UserResponse = Depends(get_current_user)
):
    """Get a single user by ID"""
    user = await db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user_to_response(user)

@api_router.put("/users/{user_id}", response_model=UserResponse)
async def update_user(
    user_id: str,
    update_data: UserUpdate,
    current_user: UserResponse = Depends(get_current_user)
):
    """Update user profile"""
    # Only allow users to update their own profile
    if user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to update this profile")
    
    # Build update dict (only include non-None values)
    update_dict = {}
    for field, value in update_data.model_dump().items():
        if value is not None:
            if field == "location" and isinstance(value, dict):
                update_dict[field] = value
            elif field == "favourites" and isinstance(value, dict):
                update_dict[field] = value
            else:
                update_dict[field] = value
    
    # Set avatar to first photo if photos are updated
    if "photos" in update_dict and update_dict["photos"]:
        update_dict["avatar"] = update_dict["photos"][0]
    
    if update_dict:
        await db.users.update_one(
            {"id": user_id},
            {"$set": update_dict}
        )
    
    # Fetch updated user
    user = await db.users.find_one({"id": user_id})
    return user_to_response(user)

# ============== Health Check ==============

@api_router.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "ok", "timestamp": datetime.utcnow().isoformat()}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
