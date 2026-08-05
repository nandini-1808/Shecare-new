import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__)))
from app.database import SessionLocal
from app.models import User
import bcrypt

db = SessionLocal()
try:
    user = db.query(User).filter(User.email == "demo@unicare.ai").first()
    hashed = bcrypt.hashpw(b"password123", bcrypt.gensalt()).decode("utf-8")
    
    if user:
        user.password = hashed
        print("Updated existing user demo@unicare.ai password to 'password123'")
    else:
        user = User(
            email="demo@unicare.ai",
            name="Priya",
            password=hashed,
            role="USER"
        )
        db.add(user)
        print("Created new user demo@unicare.ai with password 'password123'")
    db.commit()
except Exception as e:
    print("Error:", e)
    db.rollback()
finally:
    db.close()
