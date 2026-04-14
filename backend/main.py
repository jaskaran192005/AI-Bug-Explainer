from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os
from routes.explain import router

load_dotenv()

app = FastAPI(title="AI Bug Explainer")

frontend_origins = os.getenv("FRONTEND_ORIGINS", "http://localhost:5173")
allow_origins = [origin.strip() for origin in frontend_origins.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allow_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router, prefix="/api")

@app.get("/")
def root():
    return {"status": "running"}


@app.get("/api/health")
def health():
    return {"status": "ok"}