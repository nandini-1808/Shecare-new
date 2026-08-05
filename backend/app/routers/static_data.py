import json
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from ..database import get_db
from ..models import Doctor, NGO, GovernmentScheme, HealthResource

router = APIRouter(prefix="/api/static", tags=["static"])

@router.get("/doctors")
def get_doctors(
    specialty: Optional[str] = Query(None),
    location: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    online_only: Optional[bool] = Query(None),
    db: Session = Depends(get_db)
):
    query = db.query(Doctor)
    
    # Auto-seed if empty
    if query.count() == 0:
        seed_doctors(db)
        query = db.query(Doctor)

    if specialty and specialty != "All":
        query = query.filter(Doctor.specialty == specialty)
    if location:
        query = query.filter(Doctor.location.contains(location))
    if online_only:
        query = query.filter(Doctor.availableOnline == True)
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            Doctor.name.like(search_term) | 
            Doctor.specialty.like(search_term) | 
            Doctor.hospital.like(search_term)
        )
        
    doctors = query.all()
    # Format JSON languages list
    result = []
    for d in doctors:
        try:
            langs = json.loads(d.languages)
        except:
            langs = [d.languages]
        result.append({
            "id": d.id,
            "name": d.name,
            "specialty": d.specialty,
            "hospital": d.hospital,
            "location": d.location,
            "experience": d.experience,
            "languages": langs,
            "rating": d.rating,
            "reviewCount": d.reviewCount,
            "aiTrustScore": d.aiTrustScore,
            "verified": d.verified,
            "govRegistration": d.govRegistration,
            "photo": d.photo,
            "bio": d.bio,
            "availableOnline": d.availableOnline,
            "consultationFee": d.consultationFee,
        })
    return result

@router.get("/ngos")
def get_ngos(
    category: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    query = db.query(NGO)
    if query.count() == 0:
        seed_ngos(db)
        query = db.query(NGO)
        
    if category and category != "All":
        query = query.filter(NGO.category == category.lower())
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            NGO.name.like(search_term) | 
            NGO.description.like(search_term) | 
            NGO.location.like(search_term)
        )
        
    ngos = query.all()
    result = []
    for n in ngos:
        try:
            services = json.loads(n.services)
        except:
            services = [n.services]
        result.append({
            "id": n.id,
            "name": n.name,
            "description": n.description,
            "services": services,
            "location": n.location,
            "phone": n.phone,
            "email": n.email,
            "website": n.website,
            "verified": n.verified,
            "category": n.category,
        })
    return result

@router.get("/gov-schemes")
def get_schemes(
    category: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    query = db.query(GovernmentScheme)
    if query.count() == 0:
        seed_schemes(db)
        query = db.query(GovernmentScheme)
        
    if category and category != "All":
        query = query.filter(GovernmentScheme.category == category.lower())
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            GovernmentScheme.name.like(search_term) | 
            GovernmentScheme.description.like(search_term)
        )
        
    return query.all()

@router.get("/resources")
def get_resources(
    category: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    query = db.query(HealthResource)
    if query.count() == 0:
        seed_resources(db)
        query = db.query(HealthResource)
        
    if category and category != "All":
        query = query.filter(HealthResource.category == category.lower())
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            HealthResource.title.like(search_term) | 
            HealthResource.content.like(search_term)
        )
        
    return query.all()

def seed_doctors(db: Session):
    docs = [
        Doctor(name="Dr. Priya Menon", specialty="Gynecologist", hospital="AIIMS Delhi", location="Delhi", experience=15, languages=json.dumps(["English", "Hindi", "Malayalam"]), rating=4.9, reviewCount=1240, aiTrustScore=97, verified=True, bio="Obstetrician & Gynecologist with 15+ years experience in reproductive health.", availableOnline=True, consultationFee=800),
        Doctor(name="Dr. Anita Sharma", specialty="PCOS Specialist", hospital="Fortis Hospital", location="Mumbai", experience=12, languages=json.dumps(["English", "Hindi", "Gujarati"]), rating=4.8, reviewCount=890, aiTrustScore=94, verified=True, bio="Dedicated to endocrinology and women's hormonal balance.", availableOnline=True, consultationFee=1200),
        Doctor(name="Dr. Kavitha Rao", specialty="Mental Health Expert", hospital="Apollo Hospital", location="Bangalore", experience=10, languages=json.dumps(["English", "Kannada", "Telugu"]), rating=4.9, reviewCount=650, aiTrustScore=96, verified=True, bio="Clinical psychologist focusing on postpartum care and stress management.", availableOnline=True, consultationFee=1000),
        Doctor(name="Dr. Sunita Patel", specialty="Nutritionist", hospital="Nanavati Hospital", location="Mumbai", experience=8, languages=json.dumps(["English", "Hindi", "Gujarati"]), rating=4.7, reviewCount=420, aiTrustScore=91, verified=True, bio="Dietitian with expertise in metabolic health and PCOS meal plans.", availableOnline=True, consultationFee=600),
        Doctor(name="Dr. Meera Krishnan", specialty="Dermatologist", hospital="CMC Vellore", location="Vellore", experience=18, languages=json.dumps(["English", "Tamil", "Hindi"]), rating=4.8, reviewCount=1050, aiTrustScore=95, verified=True, bio="Dermatology consultant specialized in hormonal acne treatments.", availableOnline=False, consultationFee=1500),
        Doctor(name="Dr. Ritu Singh", specialty="Pregnancy & Obstetrics", hospital="Safdarjung Hospital", location="Delhi", experience=20, languages=json.dumps(["English", "Hindi", "Punjabi"]), rating=4.9, reviewCount=2100, aiTrustScore=98, verified=True, bio="High-risk pregnancy advisor with multiple published journals.", availableOnline=True, consultationFee=900),
    ]
    db.add_all(docs)
    db.commit()

def seed_ngos(db: Session):
    ngos = [
        NGO(name="Sneha India", description="Focuses on women's health, nutrition, and prevention of violence.", services=json.dumps(["Health Camps", "Counselling", "Nutrition Kits"]), location="Dharavi, Mumbai", phone="+91 22 2661 4488", email="info@sneha.org", website="https://sneha.org", verified=True, category="medical"),
        NGO(name="Majlis Legal Centre", description="Provides legal aid, representation, and advocacy for women.", services=json.dumps(["Legal Aid", "Rights Education", "Court Help"]), location="Bandra, Mumbai", phone="+91 22 2666 8899", email="help@majlis.org", website="https://majlis.org", verified=True, category="legal"),
        NGO(name="Aanchal Foundation", description="Offers emergency shelter and support for victims of domestic abuse.", services=json.dumps(["Emergency Shelter", "Counselling", "Rehabilitation"]), location="South Delhi, Delhi", phone="+91 11 4455 6677", email="support@aanchal.org", website="https://aanchal.org", verified=True, category="shelter"),
        NGO(name="MindCare Women", description="Dedicated to women's mental health support groups and therapy.", services=json.dumps(["Therapy Groups", "Crisis Hotline", "Wellness Workshops"]), location="Indiranagar, Bangalore", phone="+91 80 5566 7788", email="hello@mindcare.org", website="https://mindcare.org", verified=True, category="counselling"),
    ]
    db.add_all(ngos)
    db.commit()

def seed_schemes(db: Session):
    schemes = [
        GovernmentScheme(name="Pradhan Mantri Matru Vandana Yojana (PMMVY)", description="Maternity benefit program offering cash incentive of Rs. 5,000 for pregnant women and lactating mothers for the first living child.", eligibility="Pregnant women and lactating mothers (except regular govt employees).", benefits="Financial aid of ₹5,000 in three installments directly to bank account.", category="maternal", link="https://wcd.nic.in", state="all"),
        GovernmentScheme(name="Janani Suraksha Yojana (JSY)", description="Safe motherhood intervention under the National Health Mission promoting institutional delivery among poor pregnant women.", eligibility="All pregnant women delivering in government health facilities.", benefits="Cash assistance up to ₹1,400 for rural and ₹700 for urban women.", category="maternal", link="https://nhm.gov.in", state="all"),
        GovernmentScheme(name="Sukanya Samriddhi Yojana", description="Girl child prosperity scheme with attractive interest rates and tax exemptions.", eligibility="Parents of a girl child below 10 years of age.", benefits="High compound interest rate, tax rebate under Sec 80C.", category="student", link="https://www.indiapost.gov.in", state="all"),
    ]
    db.add_all(schemes)
    db.commit()

def seed_resources(db: Session):
    resources = [
        HealthResource(title="Understanding PCOS: Symptoms and Management", category="pcos", content="Polycystic Ovary Syndrome (PCOS) affects millions of women. Symptoms include irregular cycles, weight changes, acne, and hair thinning. Focus on low glycemic index foods, strength training, and stress relief to support insulin resistance.", type="article", readTime=5, featured=True),
        HealthResource(title="First Trimester Guide: What to Expect", category="pregnancy", content="During weeks 1-12 of pregnancy, your body undergoes massive hormonal adaptations. Fatigue, morning sickness, and mood shifts are common. Prioritize folic acid, hydration, and prenatal visits.", type="guide", readTime=8, featured=True),
    ]
    db.add_all(resources)
    db.commit()
