from contextlib import asynccontextmanager

import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from object_detector.config import API_HOST, API_PORT
from object_detector.routes.detection import router as detection_router
from object_detector.services.model import OWLv2Detector


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.detector = OWLv2Detector()
    try:
        yield
    finally:
        del app.state.detector


app = FastAPI(title="Object Detector API", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(detection_router)

@app.get("/health", tags=["health"])
def health():
    return {"status": "ok"}


def start() -> None:
    uvicorn.run(
        "object_detector.main:app",
        host=API_HOST,
        port=int(API_PORT),
        reload=True,
    )


if __name__ == "__main__":
    start()