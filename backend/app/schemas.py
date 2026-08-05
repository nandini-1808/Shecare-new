from pydantic import BaseModel, EmailStr
from typing import Optional, List, Dict, Any
from datetime import datetime

# Auth Schemas
class SignupRequest(BaseModel):
    email: str
    password: Optional[str] = None
    name: Optional[str] = None

class LoginRequest(BaseModel):
    email: str
    password: str

class ProfileBase(BaseModel):
    age: int
    height: float
    weight: float
    medicalHistory: str
    allergies: str
    healthGoals: str
    cycleLength: Optional[int] = None
    lastPeriodDate: Optional[str] = None
    conditions: Optional[str] = None  # JSON-encoded string
    bloodGroup: Optional[str] = None
    pregnancyStatus: Optional[str] = "not_pregnant"

class ProfileCreate(ProfileBase):
    pass

class ProfileResponse(ProfileBase):
    id: str
    userId: str
    class Config:
        from_attributes = True

class UserResponse(BaseModel):
    email: str
    name: str
    role: str
    profile: Optional[ProfileResponse] = None

class LoginResponse(BaseModel):
    success: bool
    user: UserResponse
    token: str

class ForgotPasswordVerifyRequest(BaseModel):
    email: str

class ForgotPasswordResetRequest(BaseModel):
    email: str
    password: str

# Chat Schemas
class ChatMessagePart(BaseModel):
    text: str

class ChatMessage(BaseModel):
    role: str  # "user" or "model"
    parts: List[ChatMessagePart]

class ChatRequest(BaseModel):
    message: str
    history: Optional[List[ChatMessage]] = None
    userProfile: Optional[Dict[str, Any]] = None

class ChatResponse(BaseModel):
    response: str
    confidence: int
    specialist: str

# Dashboard CRUD Schemas
class AppointmentCreate(BaseModel):
    doctorId: str
    date: str
    time: str
    type: str
    notes: Optional[str] = None

class AppointmentResponse(BaseModel):
    id: str
    doctorId: str
    doctorName: Optional[str] = None
    doctorSpecialty: Optional[str] = None
    doctorHospital: Optional[str] = None
    date: str
    time: str
    type: str
    status: str
    notes: Optional[str] = None
    createdAt: datetime
    class Config:
        from_attributes = True

class HealthPassportCreate(BaseModel):
    reportType: str
    fileName: str
    fileUrl: Optional[str] = None
    date: str
    notes: Optional[str] = None

class HealthPassportResponse(BaseModel):
    id: str
    reportType: str
    fileName: str
    fileUrl: Optional[str] = None
    date: str
    notes: Optional[str] = None
    createdAt: datetime
    class Config:
        from_attributes = True

class EmergencyContactCreate(BaseModel):
    name: str
    phone: str
    relation: str
    isPrimary: Optional[bool] = False

class EmergencyContactResponse(BaseModel):
    id: str
    name: str
    phone: str
    relation: str
    isPrimary: bool
    class Config:
        from_attributes = True

class CommunityPostCreate(BaseModel):
    nickname: str
    content: str
    topic: str
    anonymous: Optional[bool] = False

class CommunityPostResponse(BaseModel):
    id: str
    userId: str
    nickname: str
    content: str
    topic: str
    anonymous: bool
    likes: int
    reported: bool
    createdAt: datetime
    class Config:
        from_attributes = True

class MedicineReminderCreate(BaseModel):
    medicineName: str
    dosage: Optional[str] = None
    time: str
    frequency: str

class MedicineReminderResponse(BaseModel):
    id: str
    medicineName: str
    dosage: Optional[str] = None
    time: str
    frequency: str
    active: bool
    createdAt: datetime
    class Config:
        from_attributes = True

class HealthGoalCreate(BaseModel):
    title: str
    targetDate: Optional[str] = None
    category: str

class HealthGoalResponse(BaseModel):
    id: str
    title: str
    targetDate: Optional[str] = None
    completed: bool
    category: str
    createdAt: datetime
    class Config:
        from_attributes = True
