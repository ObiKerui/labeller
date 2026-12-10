import os
from pathlib import Path as FilePath

from dotenv import load_dotenv

load_dotenv()

def get_database_url() -> str:
    url = os.getenv("DATABASE_URL")
    if not url:
        raise RuntimeError("DATABASE_URL is not set")
    return url

API_HOST = os.getenv("API_HOST", "0.0.0.0")
API_PORT = os.getenv("API_PORT", "8000")

MQTT_HOST = os.getenv(
    "MQTT_HOST",
    "localhost",
)

MQTT_PORT = int(
    os.getenv(
        "MQTT_PORT",
        "1883",
    )
)

DATA_DIRECTORY = FilePath(__file__).resolve().parents[1] / "data"
IMAGE_DIRECTORY = DATA_DIRECTORY / "images"
DATASETS_DIRECTORY = DATA_DIRECTORY / "datasets"
