import logging
from contextlib import asynccontextmanager

import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from rest_api.config import API_HOST, API_PORT
from rest_api.routes.datasets import router as datasets_router
from rest_api.routes.images import router as images_router

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s - %(message)s",
)

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):

    # app.state.mqtt_service = MqttService(
    #     host=MQTT_HOST,
    #     port=MQTT_PORT,
    #     topic="mission/events",        
    #     on_message=event_service.handle
    # )

    # app.state.mqtt_service.start()

    yield

    # app.state.mqtt_service.stop()

app = FastAPI(
    title="Finance App API",
    version="0.1.0",
    lifespan=lifespan,
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# init_engine(
#     get_database_url(),
#     pool_pre_ping=True,
# )

app.include_router(images_router.router)
app.include_router(datasets_router.router)

@app.get("/health", tags=["health"])
def health():
    return {"status": "ok"}


def start() -> None:
    uvicorn.run(
        "rest_api.main:app",
        host=API_HOST,
        port=int(API_PORT),
        reload=True,
    )


if __name__ == "__main__":
    start()