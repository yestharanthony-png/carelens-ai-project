from datetime import timedelta
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from services.auth_service import create_access_token, ACCESS_TOKEN_EXPIRE_MINUTES, get_current_user, TokenData
from db.database import db_manager

router = APIRouter(prefix="/api/auth", tags=["Auth"])

class LoginRequest(BaseModel):
    username: str
    password: str

@router.post("/login")
def login(request: LoginRequest):
    users = db_manager.get_all("users", {"username": request.username})
    user = users[0] if users else None
    
    if not user or user.get("password") != request.password:
        raise HTTPException(status_code=401, detail="Incorrect username or password")
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user["username"], "role": user["role"]},
        expires_delta=access_token_expires
    )
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "name": user["name"],
            "username": user["username"],
            "role": user["role"]
        }
    }

@router.get("/me")
def get_me(current_user: TokenData = Depends(get_current_user)):
    users = db_manager.get_all("users", {"username": current_user.username})
    user = users[0] if users else None
    return {
        "user": {
            "name": user["name"],
            "username": user["username"],
            "role": user["role"]
        }
    }
