from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import spacy
from spacy.matcher import PhraseMatcher
import io
import PyPDF2
import re

app = FastAPI()

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load spaCy model
# Note: You'll need to run 'python -m spacy download en_core_web_md' locally
try:
    nlp = spacy.load("en_core_web_md")
except:
    nlp = spacy.blank("en")

SKILL_DB = [
    "Python", "JavaScript", "React", "Node.js", "Java", "C++", "SQL", "AWS",
    "Docker", "Kubernetes", "Machine Learning", "Data Science", "TypeScript",
    "Go", "Rust", "Swift", "PHP", "Laravel", "Django", "FastAPI", "DevOps"
]

def extract_text_from_pdf(file_bytes):
    pdf_reader = PyPDF2.PdfReader(io.BytesIO(file_bytes))
    text = ""
    for page in pdf_reader.pages:
        text += page.extract_text()
    return text

def extract_skills(text):
    doc = nlp(text.lower())
    found_skills = []
    for skill in SKILL_DB:
        if re.search(rf'\b{re.escape(skill.lower())}\b', doc.text):
            found_skills.append(skill)
    return list(set(found_skills))

@app.post("/analyze")
async def analyze_resume(file: UploadFile = File(...), job_description: str = Form(...)):
    if not file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are supported")
    
    try:
        content = await file.read()
        resume_text = extract_text_from_pdf(content)
        
        resume_skills = extract_skills(resume_text)
        jd_skills = extract_skills(job_description)
        
        # Calculate matching score
        if not jd_skills:
            match_score = 0
        else:
            intersection = set(resume_skills).intersection(set(jd_skills))
            match_score = (len(intersection) / len(jd_skills)) * 100
        
        missing_skills = list(set(jd_skills) - set(resume_skills))
        
        return {
            "score": round(match_score, 2),
            "resume_skills": resume_skills,
            "jd_skills": jd_skills,
            "missing_skills": missing_skills,
            "summary": "Strong Match" if match_score > 70 else "Partial Match" if match_score > 40 else "Needs Improvement"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)