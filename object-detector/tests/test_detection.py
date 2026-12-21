from io import BytesIO

import pytest
from fastapi.testclient import TestClient
from PIL import Image

from object_detector import main


class FakeDetector:
    def __init__(self):
        self.calls = []
        self.detections = [
            {"label": "cat", "score": 0.9, "box": [1.0, 2.0, 3.0, 4.0]}
        ]

    def detect(self, image, labels, threshold):
        self.calls.append((image.size, labels, threshold))
        return self.detections


@pytest.fixture
def detector(monkeypatch):
    fake = FakeDetector()
    monkeypatch.setattr(main, "OWLv2Detector", lambda: fake)
    return fake


@pytest.fixture
def client(detector):
    with TestClient(main.app) as client:
        yield client


def image_bytes():
    buffer = BytesIO()
    Image.new("RGB", (10, 20), "red").save(buffer, format="PNG")
    return buffer.getvalue()


def detection_request(client, labels=("cat",), threshold=None, image=None):
    if image is None:
        image = image_bytes()
    fields = [("image", ("image.png", image, "image/png"))]
    fields.extend(("labels", (None, label)) for label in labels)
    if threshold is not None:
        fields.append(("threshold", (None, str(threshold))))
    return client.post("/detect", files=fields)


def test_lifespan_initializes_and_reuses_detector(monkeypatch):
    instances = []

    def create_detector():
        instance = FakeDetector()
        instances.append(instance)
        return instance

    monkeypatch.setattr(main, "OWLv2Detector", create_detector)
    with TestClient(main.app) as client:
        assert main.app.state.detector is instances[0]
        assert detection_request(client).status_code == 200
        assert detection_request(client).status_code == 200
        assert len(instances) == 1
        assert len(instances[0].calls) == 2
    assert not hasattr(main.app.state, "detector")


def test_detect_returns_results_and_passes_form_inputs(client, detector):
    response = detection_request(client, labels=("cat", "dog"), threshold=0.4)

    assert response.status_code == 200
    assert response.json() == {"detections": detector.detections}
    assert detector.calls == [((10, 20), ["cat", "dog"], 0.4)]


def test_detect_defaults_threshold_and_returns_empty_results(client, detector):
    detector.detections = []

    response = detection_request(client)

    assert response.status_code == 200
    assert response.json() == {"detections": []}
    assert detector.calls == [((10, 20), ["cat"], 0.1)]


@pytest.mark.parametrize("threshold", [0, 1])
def test_detect_accepts_threshold_bounds(client, detector, threshold):
    assert detection_request(client, threshold=threshold).status_code == 200
    assert detector.calls[0][2] == threshold


@pytest.mark.parametrize("threshold", [-0.01, 1.01, "nan", "inf", "not-a-number"])
def test_detect_rejects_invalid_threshold(client, detector, threshold):
    assert detection_request(client, threshold=threshold).status_code == 422
    assert detector.calls == []


@pytest.mark.parametrize("labels", [(), ("",), ("  ",), ("cat", " ")])
def test_detect_rejects_missing_or_empty_labels(client, detector, labels):
    assert detection_request(client, labels=labels).status_code == 422
    assert detector.calls == []


@pytest.mark.parametrize("image", [b"", b"not an image", image_bytes()[:30]])
def test_detect_rejects_invalid_image(client, detector, image):
    response = detection_request(client, image=image)

    assert response.status_code == 400
    assert response.json() == {"detail": "Invalid image"}
    assert detector.calls == []


def test_detect_requires_image(client, detector):
    response = client.post("/detect", files=[("labels", (None, "cat"))])

    assert response.status_code == 422
    assert detector.calls == []


def test_inference_failure_is_not_hidden(client, detector, monkeypatch):
    def fail(*args):
        raise RuntimeError("inference failed")

    monkeypatch.setattr(detector, "detect", fail)
    with pytest.raises(RuntimeError, match="inference failed"):
        detection_request(client)


def test_startup_failure_is_not_hidden(monkeypatch):
    def fail():
        raise RuntimeError("model failed to load")

    monkeypatch.setattr(main, "OWLv2Detector", fail)
    with pytest.raises(RuntimeError, match="model failed to load"):
        with TestClient(main.app):
            pass
