from datetime import datetime, timedelta
from typing import Optional, Dict
import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
from db.database import db_manager

# Config
SECRET_KEY = "super_secret_jwt_key_for_meditwin"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7 # 7 days

security = HTTPBearer()

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None
    role: Optional[str] = None

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        role: str = payload.get("role")
        if username is None or role is None:
            raise credentials_exception
        token_data = TokenData(username=username, role=role)
    except jwt.PyJWTError:
        raise credentials_exception
    return token_data

def get_current_doctor(current_user: TokenData = Depends(get_current_user)):
    if current_user.role != "doctor":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Requires doctor privileges"
        )
    return current_user

def init_mock_users():
    """Seed dummy users for testing."""
    users = [
        {
            "_id": "user_doctor",
            "username": "doctor@meditwin.com",
            "password": "password123", # Plain text for prototype
            "role": "doctor",
            "name": "Dr. Sarah Jenkins"
        },
        {
            "_id": "user_patient",
            "username": "patient@meditwin.com",
            "password": "password123", # Plain text for prototype
            "role": "patient",
            "name": "John Doe"
        }
    ]
    for u in users:
        existing = db_manager.get_all("users", {"username": u["username"]})
        if not existing:
            db_manager.insert("users", u)

# Auto-seed on module load
init_mock_users()
