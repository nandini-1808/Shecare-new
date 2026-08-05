import uuid
from datetime import datetime
from sqlalchemy import Column, String, Integer, Float, Boolean, DateTime, ForeignKey, Table
from sqlalchemy.orm import relationship
from .database import Base

def generate_uuid():
    return str(uuid.uuid4())

class User(Base):
    __tablename__ = "User"

    id = Column(String, primary_key=True, default=generate_uuid)
    email = Column(String, unique=True, nullable=False)
    name = Column(String, nullable=False)
    password = Column(String, nullable=False)
    role = Column(String, default="USER")
    createdAt = Column(DateTime, default=datetime.utcnow)
    updatedAt = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    profile = relationship("Profile", uselist=False, back_populates="user", cascade="all, delete-orphan")
    appointments = relationship("Appointment", back_populates="user", cascade="all, delete-orphan")
    emergencyContacts = relationship("EmergencyContact", back_populates="user", cascade="all, delete-orphan")
    healthPassport = relationship("HealthPassport", back_populates="user", cascade="all, delete-orphan")
    communityPosts = relationship("CommunityPost", back_populates="user", cascade="all, delete-orphan")
    healthGoals = relationship("HealthGoal", back_populates="user", cascade="all, delete-orphan")
    medicineReminders = relationship("MedicineReminder", back_populates="user", cascade="all, delete-orphan")

class Profile(Base):
    __tablename__ = "Profile"

    id = Column(String, primary_key=True, default=generate_uuid)
    userId = Column(String, ForeignKey("User.id", ondelete="CASCADE"), unique=True, nullable=False)
    age = Column(Integer, nullable=False)
    gender = Column(String, default="female")
    height = Column(Float, nullable=False)
    weight = Column(Float, nullable=False)
    medicalHistory = Column(String, nullable=False)
    allergies = Column(String, nullable=False)
    healthGoals = Column(String, nullable=False)
    cycleLength = Column(Integer, nullable=True)
    lastPeriodDate = Column(String, nullable=True)
    conditions = Column(String, nullable=True)  # JSON-string
    bloodGroup = Column(String, nullable=True)
    pregnancyStatus = Column(String, default="not_pregnant")

    user = relationship("User", back_populates="profile")

class AuditLog(Base):
    __tablename__ = "AuditLog"

    id = Column(String, primary_key=True, default=generate_uuid)
    userId = Column(String, nullable=True)
    action = Column(String, nullable=False)
    details = Column(String, nullable=False)
    ipAddress = Column(String, nullable=True)
    createdAt = Column(DateTime, default=datetime.utcnow)

class Doctor(Base):
    __tablename__ = "Doctor"

    id = Column(String, primary_key=True, default=generate_uuid)
    name = Column(String, nullable=False)
    specialty = Column(String, nullable=False)
    hospital = Column(String, nullable=False)
    location = Column(String, nullable=False)
    experience = Column(Integer, nullable=False)
    languages = Column(String, nullable=False)  # JSON-string list
    rating = Column(Float, default=0.0)
    reviewCount = Column(Integer, default=0)
    aiTrustScore = Column(Integer, default=0)
    verified = Column(Boolean, default=False)
    govRegistration = Column(String, nullable=True)
    photo = Column(String, nullable=True)
    bio = Column(String, nullable=True)
    availableOnline = Column(Boolean, default=True)
    consultationFee = Column(Integer, nullable=True)
    createdAt = Column(DateTime, default=datetime.utcnow)

    appointments = relationship("Appointment", back_populates="doctor", cascade="all, delete-orphan")
    reviews = relationship("DoctorReview", back_populates="doctor", cascade="all, delete-orphan")

class DoctorReview(Base):
    __tablename__ = "DoctorReview"

    id = Column(String, primary_key=True, default=generate_uuid)
    doctorId = Column(String, ForeignKey("Doctor.id", ondelete="CASCADE"), nullable=False)
    userId = Column(String, nullable=False)
    rating = Column(Integer, nullable=False)
    comment = Column(String, nullable=False)
    createdAt = Column(DateTime, default=datetime.utcnow)

    doctor = relationship("Doctor", back_populates="reviews")

class Appointment(Base):
    __tablename__ = "Appointment"

    id = Column(String, primary_key=True, default=generate_uuid)
    userId = Column(String, ForeignKey("User.id", ondelete="CASCADE"), nullable=False)
    doctorId = Column(String, ForeignKey("Doctor.id", ondelete="CASCADE"), nullable=False)
    date = Column(String, nullable=False)
    time = Column(String, nullable=False)
    type = Column(String, nullable=False)  # video, chat, in-person
    status = Column(String, default="scheduled")  # scheduled, completed, cancelled
    notes = Column(String, nullable=True)
    createdAt = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="appointments")
    doctor = relationship("Doctor", back_populates="appointments")

class HealthPassport(Base):
    __tablename__ = "HealthPassport"

    id = Column(String, primary_key=True, default=generate_uuid)
    userId = Column(String, ForeignKey("User.id", ondelete="CASCADE"), nullable=False)
    reportType = Column(String, nullable=False)  # lab_report, prescription, vaccination, other
    fileName = Column(String, nullable=False)
    fileUrl = Column(String, nullable=True)
    date = Column(String, nullable=False)
    notes = Column(String, nullable=True)
    createdAt = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="healthPassport")

class EmergencyContact(Base):
    __tablename__ = "EmergencyContact"

    id = Column(String, primary_key=True, default=generate_uuid)
    userId = Column(String, ForeignKey("User.id", ondelete="CASCADE"), nullable=False)
    name = Column(String, nullable=False)
    phone = Column(String, nullable=False)
    relation = Column(String, nullable=False)
    isPrimary = Column(Boolean, default=False)

    user = relationship("User", back_populates="emergencyContacts")

class HealthGoal(Base):
    __tablename__ = "HealthGoal"

    id = Column(String, primary_key=True, default=generate_uuid)
    userId = Column(String, ForeignKey("User.id", ondelete="CASCADE"), nullable=False)
    title = Column(String, nullable=False)
    targetDate = Column(String, nullable=True)
    completed = Column(Boolean, default=False)
    category = Column(String, nullable=False)  # fitness, nutrition, mental, cycle, medical
    createdAt = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="healthGoals")

class MedicineReminder(Base):
    __tablename__ = "MedicineReminder"

    id = Column(String, primary_key=True, default=generate_uuid)
    userId = Column(String, ForeignKey("User.id", ondelete="CASCADE"), nullable=False)
    medicineName = Column(String, nullable=False)
    dosage = Column(String, nullable=True)
    time = Column(String, nullable=False)  # HH:MM
    frequency = Column(String, nullable=False)
    active = Column(Boolean, default=True)
    createdAt = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="medicineReminders")

class HealthResource(Base):
    __tablename__ = "HealthResource"

    id = Column(String, primary_key=True, default=generate_uuid)
    title = Column(String, nullable=False)
    category = Column(String, nullable=False)
    content = Column(String, nullable=False)
    type = Column(String, nullable=False)
    readTime = Column(Integer, nullable=True)
    imageUrl = Column(String, nullable=True)
    tags = Column(String, nullable=True)  # JSON-string array
    featured = Column(Boolean, default=False)
    createdAt = Column(DateTime, default=datetime.utcnow)

class GovernmentScheme(Base):
    __tablename__ = "GovernmentScheme"

    id = Column(String, primary_key=True, default=generate_uuid)
    name = Column(String, nullable=False)
    description = Column(String, nullable=False)
    eligibility = Column(String, nullable=False)
    benefits = Column(String, nullable=False)
    category = Column(String, nullable=False)
    link = Column(String, nullable=True)
    state = Column(String, nullable=True)
    active = Column(Boolean, default=True)
    createdAt = Column(DateTime, default=datetime.utcnow)

class NGO(Base):
    __tablename__ = "NGO"

    id = Column(String, primary_key=True, default=generate_uuid)
    name = Column(String, nullable=False)
    description = Column(String, nullable=False)
    services = Column(String, nullable=False)  # JSON-string array
    location = Column(String, nullable=False)
    phone = Column(String, nullable=True)
    email = Column(String, nullable=True)
    website = Column(String, nullable=True)
    verified = Column(Boolean, default=False)
    category = Column(String, nullable=False)
    createdAt = Column(DateTime, default=datetime.utcnow)

class CommunityPost(Base):
    __tablename__ = "CommunityPost"

    id = Column(String, primary_key=True, default=generate_uuid)
    userId = Column(String, ForeignKey("User.id", ondelete="CASCADE"), nullable=False)
    nickname = Column(String, nullable=False)
    content = Column(String, nullable=False)
    topic = Column(String, nullable=False)
    anonymous = Column(Boolean, default=False)
    likes = Column(Integer, default=0)
    reported = Column(Boolean, default=False)
    createdAt = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="communityPosts")
