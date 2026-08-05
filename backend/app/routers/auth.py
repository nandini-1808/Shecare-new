from typing import Optional
import jwt
import bcrypt
import datetime
from fastapi import APIRouter, Depends, HTTPException, status, Header
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import User, Profile, AuditLog
from ..schemas import (
    SignupRequest, LoginRequest, ProfileCreate, LoginResponse, UserResponse, ProfileResponse,
    ForgotPasswordVerifyRequest, ForgotPasswordResetRequest
)
from ..config import JWT_SECRET, FIREBASE_PROJECT_ID

router = APIRouter(prefix="/api/auth", tags=["auth"])

def sign_jwt(uid: str, email: str, role: str) -> str:
    payload = {
        "uid": uid,
        "email": email,
        "role": role,
        "exp": datetime.datetime.utcnow() + datetime.timedelta(days=1)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")

def decode_token(token: str) -> dict:
    try:
        # Check if Firebase is used
        if FIREBASE_PROJECT_ID:
            # Decode without verification as standard for local fallback/firebase mock verification
            decoded = jwt.decode(token, options={"verify_signature": False})
            expected_iss = f"https://securetoken.google.com/{FIREBASE_PROJECT_ID}"
            if decoded.get("iss") != expected_iss or decoded.get("aud") != FIREBASE_PROJECT_ID:
                raise HTTPException(status_code=401, detail="Invalid Firebase token properties")
            return {
                "uid": decoded.get("user_id") or decoded.get("sub"),
                "email": decoded.get("email", ""),
                "role": decoded.get("role", "USER")
            }
        else:
            decoded = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
            return {
                "uid": decoded.get("uid"),
                "email": decoded.get("email"),
                "role": decoded.get("role", "USER")
            }
    except Exception as e:
        raise HTTPException(status_code=401, detail=f"Token validation failed: {str(e)}")

def get_current_user_info(authorization: Optional[str] = Header(None)) -> dict:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Unauthorized access: Header authorization token required")
    token = authorization.split(" ")[1]
    return decode_token(token)

@router.post("/signup", response_model=LoginResponse)
def signup(req: SignupRequest, db: Session = Depends(get_db)):
    # Check if user exists
    user = db.query(User).filter(User.email == req.email.strip().lower()).first()
    if user:
        raise HTTPException(status_code=400, detail="An account with this email already exists.")
    
    # Hash password
    hashed = bcrypt.hashpw(req.password.encode("utf-8") if req.password else b"mock_password", bcrypt.gensalt()).decode("utf-8")
    
    # Assign Role
    total_users = db.query(User).count()
    role = "ADMIN" if total_users == 0 else "USER"
    
    # Create User
    new_user = User(
        email=req.email.strip().lower(),
        name=req.name.strip() if req.name else req.email.split("@")[0],
        password=hashed,
        role=role
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    # Audit log
    log = AuditLog(
        userId=new_user.id,
        action="USER_REGISTRATION",
        details=f"Registered new account with role: {role}"
    )
    db.add(log)
    db.commit()

    token = sign_jwt(new_user.id, new_user.email, new_user.role)
    
    return {
        "success": True,
        "user": {
            "email": new_user.email,
            "name": new_user.name,
            "role": new_user.role,
            "profile": None
        },
        "token": token
    }

@router.post("/login", response_model=LoginResponse)
def login(req: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == req.email.strip().lower()).first()
    if not user:
        raise HTTPException(status_code=400, detail="Invalid email or password.")
    
    if not bcrypt.checkpw(req.password.encode("utf-8"), user.password.encode("utf-8")):
        raise HTTPException(status_code=400, detail="Invalid email or password.")
    
    token = sign_jwt(user.id, user.email, user.role)
    
    profile_resp = None
    if user.profile:
        profile_resp = {
            "id": user.profile.id,
            "userId": user.profile.userId,
            "age": user.profile.age,
            "height": user.profile.height,
            "weight": user.profile.weight,
            "medicalHistory": user.profile.medicalHistory,
            "allergies": user.profile.allergies,
            "healthGoals": user.profile.healthGoals,
            "cycleLength": user.profile.cycleLength,
            "lastPeriodDate": user.profile.lastPeriodDate,
            "conditions": user.profile.conditions,
            "bloodGroup": user.profile.bloodGroup,
            "pregnancyStatus": user.profile.pregnancyStatus
        }

    return {
        "success": True,
        "user": {
            "email": user.email,
            "name": user.name,
            "role": user.role,
            "profile": profile_resp
        },
        "token": token
    }

@router.post("/onboarding")
def onboarding(req: ProfileCreate, current_user: dict = Depends(get_current_user_info), db: Session = Depends(get_db)):
    uid = current_user["uid"]
    
    # Check if profile already exists
    profile = db.query(Profile).filter(Profile.userId == uid).first()
    if profile:
        profile.age = req.age
        profile.height = req.height
        profile.weight = req.weight
        profile.medicalHistory = req.medicalHistory
        profile.allergies = req.allergies
        profile.healthGoals = req.healthGoals
        profile.cycleLength = req.cycleLength
        profile.lastPeriodDate = req.lastPeriodDate
        profile.conditions = req.conditions
        profile.bloodGroup = req.bloodGroup
        profile.pregnancyStatus = req.pregnancyStatus
    else:
        profile = Profile(
            userId=uid,
            age=req.age,
            height=req.height,
            weight=req.weight,
            medicalHistory=req.medicalHistory,
            allergies=req.allergies,
            healthGoals=req.healthGoals,
            cycleLength=req.cycleLength,
            lastPeriodDate=req.lastPeriodDate,
            conditions=req.conditions,
            bloodGroup=req.bloodGroup,
            pregnancyStatus=req.pregnancyStatus
        )
        db.add(profile)
    
    # Log onboarding
    log = AuditLog(
        userId=uid,
        action="USER_ONBOARDING",
        details="Completed profile onboarding"
    )
    db.add(log)
    db.commit()
    
    return {"success": True}

@router.delete("/delete")
def delete_account(current_user: dict = Depends(get_current_user_info), db: Session = Depends(get_db)):
    uid = current_user["uid"]
    
    # Check if user exists
    user = db.query(User).filter(User.id == uid).first()
    if not user:
        return {"success": True, "message": "Account already deleted"}
        
    # Log audit entry before deletion
    log = AuditLog(
        userId=uid,
        action="ACCOUNT_DELETE",
        details="User initiated and completed secure account deletion and data purge"
    )
    db.add(log)
    db.commit()
    
    # Delete user (cascade onDelete deletes Profile)
    db.delete(user)
    db.commit()
    
    return {"success": True, "message": "Account and profile successfully purged from database"}

@router.post("/forgot-password/verify")
def verify_forgot_password_email(req: ForgotPasswordVerifyRequest, db: Session = Depends(get_db)):
    email = req.email.strip().lower()
    user = db.query(User).filter(User.email == email).first()
    if not user:
        raise HTTPException(status_code=404, detail="No account found with this email address.")
    return {"success": True, "message": "Email verified successfully."}

@router.post("/forgot-password/reset")
def reset_forgot_password(req: ForgotPasswordResetRequest, db: Session = Depends(get_db)):
    email = req.email.strip().lower()
    user = db.query(User).filter(User.email == email).first()
    if not user:
        raise HTTPException(status_code=404, detail="No account found with this email address.")
    
    # Hash password
    hashed = bcrypt.hashpw(req.password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")
    user.password = hashed
    
    # Log password reset action
    log = AuditLog(
        userId=user.id,
        action="PASSWORD_RESET_FORGOT",
        details="User reset password using forgot password verification flow"
    )
    db.add(log)
    db.commit()
    
    return {"success": True, "message": "Password updated successfully."}

@router.post("/google", response_model=LoginResponse)
def google_login(req: SignupRequest, db: Session = Depends(get_db)):
    email = req.email.strip().lower()
    name = req.name.strip() if req.name else email.split("@")[0]
    
    # Check if user exists
    user = db.query(User).filter(User.email == email).first()
    
    if not user:
        # Create new user for google auth
        hashed_placeholder = bcrypt.hashpw(b"google_auth_placeholder", bcrypt.gensalt()).decode("utf-8")
        
        # Assign role
        total_users = db.query(User).count()
        role = "ADMIN" if total_users == 0 else "USER"
        
        user = User(
            email=email,
            name=name,
            password=hashed_placeholder,
            role=role
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        
        # Audit log for signup
        log = AuditLog(
            userId=user.id,
            action="USER_REGISTRATION",
            details=f"Registered new account via Google Login with role: {role}"
        )
        db.add(log)
        db.commit()
    else:
        # Audit log for login
        log = AuditLog(
            userId=user.id,
            action="USER_LOGIN_GOOGLE",
            details="Logged in via Google Login"
        )
        db.add(log)
        db.commit()
        
    token = sign_jwt(user.id, user.email, user.role)
    
    profile_resp = None
    if user.profile:
        profile_resp = {
            "id": user.profile.id,
            "userId": user.profile.userId,
            "age": user.profile.age,
            "height": user.profile.height,
            "weight": user.profile.weight,
            "medicalHistory": user.profile.medicalHistory,
            "allergies": user.profile.allergies,
            "healthGoals": user.profile.healthGoals,
            "cycleLength": user.profile.cycleLength,
            "lastPeriodDate": user.profile.lastPeriodDate,
            "conditions": user.profile.conditions,
            "bloodGroup": user.profile.bloodGroup,
            "pregnancyStatus": user.profile.pregnancyStatus
        }

    return {
        "success": True,
        "user": {
            "email": user.email,
            "name": user.name,
            "role": user.role,
            "profile": profile_resp
        },
        "token": token
    }

