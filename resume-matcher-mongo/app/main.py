from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware   # 👈 ADD THIS
from app.routes import upload_routes, analyze_routes, reset_routes

app = FastAPI(title="Resume Matcher API MongoDB", version="1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # frontend origin
    allow_credentials=True,
    allow_methods=["*"],  # Allow all methods
    allow_headers=["*"],  # Allow all headers
)


app.include_router(upload_routes.router, tags=["Upload"])
app.include_router(analyze_routes.router, tags=["Analyze"])
app.include_router(reset_routes.router, tags=["Reset"])

@app.get("/")
def root():
    return {"message": "Resume Matcher API with MongoDB is running", "docs": "/docs"}
