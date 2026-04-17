from fastapi import FastAPI
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
import random

app = FastAPI(title="AuraTwin Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # For hackathon MVP
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class Habits(BaseModel):
    sugar_intake: int # 0-100 grams
    sleep_hours: int  # hours
    activity_level: int # 0-100 scale

class PredictionRequest(BaseModel):
    current_year: int = 2026
    target_year: int
    current_habits: Habits
    current_age: int

class OrganStress(BaseModel):
    heart: float
    liver: float
    brain: float

class PredictionResponse(BaseModel):
    biological_age: float
    glucose_level: float
    cortisol_level: float
    hrv: float
    organ_stress: OrganStress
    twin_voice_message: str

@app.post("/api/predict", response_model=PredictionResponse)
def predict_health(req: PredictionRequest):
    years_delta = req.target_year - req.current_year
    if years_delta < 0:
        years_delta = 0
        
    # Predictive engine base values
    age = req.current_age + years_delta
    
    # Simple linear decay model based on habits
    sugar_impact = (req.current_habits.sugar_intake - 50) / 50.0  # Normalized around 50g
    sleep_impact = (7 - req.current_habits.sleep_hours) / 7.0     # Penalty for <7 hrs
    activity_impact = (50 - req.current_habits.activity_level) / 50.0 # Penalty for low activity
    
    overall_strain = (sugar_impact + sleep_impact + activity_impact) * 0.1 * years_delta
    
    bio_age = max(0, age + (overall_strain * 5))
    
    glucose = max(60.0, 90.0 + (sugar_impact * 20 * (years_delta / 10.0)))
    cortisol = max(5.0, 15.0 + (sleep_impact * 10 * (years_delta / 10.0)))
    hrv = max(20.0, 60.0 - (activity_impact * 15 * (years_delta / 10.0)))
    
    # Organ stress is 0-100
    stress_heart = min(100.0, max(0.0, (activity_impact * 40) + 10 + (years_delta * 1.5)))
    stress_liver = min(100.0, max(0.0, (sugar_impact * 50) + 5 + (years_delta * 2)))
    stress_brain = min(100.0, max(0.0, (sleep_impact * 60) + 5 + (years_delta * 1.5)))
    
    # Twin Voice Logic (Agentic Feedback Simulation)
    message = f"I am your twin in {req.target_year}. "
    if years_delta == 0:
        message = "Hi, I am your twin right now. Let's adjust our habits and use the timeline to see our future."
    elif overall_strain > 0.5:
        message += f"Your cardiovascular strain and liver stress have increased significantly. Your biological age is {bio_age:.1f}, older than your chronological age. The habits you maintained since 2026 are accelerating aging."
    elif overall_strain < -0.2:
        message += f"Great job on the habits! In {req.target_year}, our biological age is better than expected at {bio_age:.1f}. Cortisol and glucose are stabilized."
    else:
        message += f"We are aging at a predictable rate. Biological age is {bio_age:.1f}. Consider optimizing sleep and reducing sugar for better longevity."
        
    return PredictionResponse(
        biological_age=bio_age,
        glucose_level=glucose,
        cortisol_level=cortisol,
        hrv=hrv,
        organ_stress=OrganStress(
            heart=stress_heart,
            liver=stress_liver,
            brain=stress_brain
        ),
        twin_voice_message=message
    )
