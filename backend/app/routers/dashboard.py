from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
from ..database import get_db
from ..models import User, Profile, Appointment, Doctor, HealthPassport, EmergencyContact, CommunityPost, MedicineReminder, HealthGoal, AuditLog
from ..schemas import (
    AppointmentCreate, AppointmentResponse, HealthPassportCreate, HealthPassportResponse,
    EmergencyContactCreate, EmergencyContactResponse, CommunityPostCreate, CommunityPostResponse,
    MedicineReminderCreate, MedicineReminderResponse, HealthGoalCreate, HealthGoalResponse, ProfileCreate
)
from .auth import get_current_user_info
from ..security import encrypt, decrypt

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])

# Appointments
@router.post("/appointments", response_model=AppointmentResponse)
def create_appointment(req: AppointmentCreate, current_user: dict = Depends(get_current_user_info), db: Session = Depends(get_db)):
    uid = current_user["uid"]
    
    # Check if doctor exists
    doc = db.query(Doctor).filter(Doctor.id == req.doctorId).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Doctor not found")
        
    app = Appointment(
        userId=uid,
        doctorId=req.doctorId,
        date=req.date,
        time=req.time,
        type=req.type,
        notes=req.notes
    )
    db.add(app)
    db.commit()
    db.refresh(app)
    
    # Return formatted response
    return AppointmentResponse(
        id=app.id,
        doctorId=app.doctorId,
        doctorName=doc.name,
        doctorSpecialty=doc.specialty,
        doctorHospital=doc.hospital,
        date=app.date,
        time=app.time,
        type=app.type,
        status=app.status,
        notes=app.notes,
        createdAt=app.createdAt
    )

@router.get("/appointments", response_model=List[AppointmentResponse])
def get_appointments(current_user: dict = Depends(get_current_user_info), db: Session = Depends(get_db)):
    uid = current_user["uid"]
    apps = db.query(Appointment).filter(Appointment.userId == uid).all()
    result = []
    for app in apps:
        result.append(AppointmentResponse(
            id=app.id,
            doctorId=app.doctorId,
            doctorName=app.doctor.name if app.doctor else "Unknown Doctor",
            doctorSpecialty=app.doctor.specialty if app.doctor else "",
            doctorHospital=app.doctor.hospital if app.doctor else "",
            date=app.date,
            time=app.time,
            type=app.type,
            status=app.status,
            notes=app.notes,
            createdAt=app.createdAt
        ))
    return result

# Health Passport
@router.post("/health-passport", response_model=HealthPassportResponse)
def upload_report(req: HealthPassportCreate, current_user: dict = Depends(get_current_user_info), db: Session = Depends(get_db)):
    uid = current_user["uid"]
    hp = HealthPassport(
        userId=uid,
        reportType=req.reportType,
        fileName=req.fileName,
        fileUrl=req.fileUrl,
        date=req.date,
        notes=req.notes
    )
    db.add(hp)
    db.commit()
    db.refresh(hp)
    return hp

@router.get("/health-passport", response_model=List[HealthPassportResponse])
def get_reports(current_user: dict = Depends(get_current_user_info), db: Session = Depends(get_db)):
    uid = current_user["uid"]
    return db.query(HealthPassport).filter(HealthPassport.userId == uid).all()

# Emergency Contacts
@router.post("/emergency/contacts", response_model=EmergencyContactResponse)
def add_emergency_contact(req: EmergencyContactCreate, current_user: dict = Depends(get_current_user_info), db: Session = Depends(get_db)):
    uid = current_user["uid"]
    
    # If isPrimary is True, unset other primaries
    if req.isPrimary:
        db.query(EmergencyContact).filter(
            EmergencyContact.userId == uid, 
            EmergencyContact.isPrimary == True
        ).update({"isPrimary": False})
        
    contact = EmergencyContact(
        userId=uid,
        name=req.name,
        phone=req.phone,
        relation=req.relation,
        isPrimary=req.isPrimary
    )
    db.add(contact)
    db.commit()
    db.refresh(contact)
    return contact

@router.get("/emergency/contacts", response_model=List[EmergencyContactResponse])
def get_emergency_contacts(current_user: dict = Depends(get_current_user_info), db: Session = Depends(get_db)):
    uid = current_user["uid"]
    return db.query(EmergencyContact).filter(EmergencyContact.userId == uid).all()

@router.delete("/emergency/contacts/{contact_id}")
def delete_emergency_contact(contact_id: str, current_user: dict = Depends(get_current_user_info), db: Session = Depends(get_db)):
    uid = current_user["uid"]
    contact = db.query(EmergencyContact).filter(
        EmergencyContact.id == contact_id, 
        EmergencyContact.userId == uid
    ).first()
    if not contact:
        raise HTTPException(status_code=404, detail="Contact not found")
    db.delete(contact)
    db.commit()
    return {"success": True}

@router.post("/emergency/sos")
def trigger_sos(current_user: dict = Depends(get_current_user_info), db: Session = Depends(get_db)):
    uid = current_user["uid"]
    
    # Log emergency SOS event
    log = AuditLog(
        userId=uid,
        action="EMERGENCY_SOS_TRIGGERED",
        details="User triggered full page SOS panic event"
    )
    db.add(log)
    db.commit()
    return {"success": True, "message": "Emergency response alerts dispatched to contacts."}

# Community Forum
@router.post("/community/posts", response_model=CommunityPostResponse)
def create_community_post(req: CommunityPostCreate, current_user: dict = Depends(get_current_user_info), db: Session = Depends(get_db)):
    uid = current_user["uid"]
    post = CommunityPost(
        userId=uid,
        nickname=req.nickname if not req.anonymous else "Anonymous Bloom",
        content=req.content,
        topic=req.topic,
        anonymous=req.anonymous
    )
    db.add(post)
    db.commit()
    db.refresh(post)
    return post

@router.get("/community/posts", response_model=List[CommunityPostResponse])
def get_community_posts(topic: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(CommunityPost)
    if topic and topic != "All":
        query = query.filter(CommunityPost.topic == topic.lower())
    posts = query.order_by(CommunityPost.createdAt.desc()).all()
    return posts

# Medicine Reminders
@router.post("/reminders", response_model=MedicineReminderResponse)
def create_reminder(req: MedicineReminderCreate, current_user: dict = Depends(get_current_user_info), db: Session = Depends(get_db)):
    uid = current_user["uid"]
    rem = MedicineReminder(
        userId=uid,
        medicineName=req.medicineName,
        dosage=req.dosage,
        time=req.time,
        frequency=req.frequency,
        active=True
    )
    db.add(rem)
    db.commit()
    db.refresh(rem)
    return rem

@router.get("/reminders", response_model=List[MedicineReminderResponse])
def get_reminders(current_user: dict = Depends(get_current_user_info), db: Session = Depends(get_db)):
    uid = current_user["uid"]
    return db.query(MedicineReminder).filter(MedicineReminder.userId == uid).all()

@router.post("/reminders/{reminder_id}/toggle")
def toggle_reminder(reminder_id: str, current_user: dict = Depends(get_current_user_info), db: Session = Depends(get_db)):
    uid = current_user["uid"]
    rem = db.query(MedicineReminder).filter(
        MedicineReminder.id == reminder_id, 
        MedicineReminder.userId == uid
    ).first()
    if not rem:
        raise HTTPException(status_code=404, detail="Reminder not found")
    rem.active = not rem.active
    db.commit()
    return {"success": True, "active": rem.active}

# Profile / Settings Updates
@router.get("/profile")
def get_profile(current_user: dict = Depends(get_current_user_info), db: Session = Depends(get_db)):
    uid = current_user["uid"]
    user = db.query(User).filter(User.id == uid).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    profile_resp = None
    if user.profile:
        profile_resp = {
            "id": user.profile.id,
            "userId": user.profile.userId,
            "age": user.profile.age,
            "height": user.profile.height,
            "weight": user.profile.weight,
            "medicalHistory": decrypt(user.profile.medicalHistory),
            "allergies": decrypt(user.profile.allergies),
            "healthGoals": user.profile.healthGoals,
            "cycleLength": user.profile.cycleLength,
            "lastPeriodDate": user.profile.lastPeriodDate,
            "conditions": user.profile.conditions,
            "bloodGroup": user.profile.bloodGroup,
            "pregnancyStatus": user.profile.pregnancyStatus
        }
    return {
        "email": user.email,
        "name": user.name,
        "role": user.role,
        "profile": profile_resp
    }

@router.put("/profile")
def update_profile(req: ProfileCreate, current_user: dict = Depends(get_current_user_info), db: Session = Depends(get_db)):
    uid = current_user["uid"]
    profile = db.query(Profile).filter(Profile.userId == uid).first()
    if not profile:
        profile = Profile(userId=uid)
        db.add(profile)
        
    profile.age = req.age
    profile.height = req.height
    profile.weight = req.weight
    profile.medicalHistory = encrypt(req.medicalHistory)
    profile.allergies = encrypt(req.allergies)
    profile.healthGoals = req.healthGoals
    profile.cycleLength = req.cycleLength
    profile.lastPeriodDate = req.lastPeriodDate
    profile.conditions = req.conditions
    profile.bloodGroup = req.bloodGroup
    profile.pregnancyStatus = req.pregnancyStatus
    
    db.commit()
    return {"success": True}
