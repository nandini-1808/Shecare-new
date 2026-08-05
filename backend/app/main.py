import uvicorn
from fastapi import FastAPI, Request, HTTPException
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base
from .routers import auth, chat, static_data, dashboard, tts

# Create tables in the database if they don't exist
Base.metadata.create_all(bind=engine)

app = FastAPI(title="HerCare AI API", version="1.0.0")

@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    return JSONResponse(
        status_code=exc.status_code,
        content={"error": exc.detail},
    )

# Setup CORS middleware
# In production, restrict allow_origins to specific domains
import os
allowed_origins = os.getenv("ALLOWED_ORIGINS", "*").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    )

# Mount Routers
app.include_router(auth.router)
app.include_router(chat.router)
app.include_router(static_data.router)
app.include_router(dashboard.router)
app.include_router(tts.router)

@app.get("/")
def read_root():
    return {"message": "Welcome to HerCare AI FastAPI backend! 🌸"}

if __name__ == "__main__":
    uvicorn.run("app.main:app", host="127.0.0.1", port=8000, reload=True)
