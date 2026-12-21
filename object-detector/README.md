# Object detector API

This standalone FastAPI service uses OWLv2 to detect objects in an uploaded image.

## Setup and startup

Install the project's dependencies in a Python 3.11+ environment, including a
PyTorch build suitable for your hardware. Then run from this directory:

```sh
uvicorn object_detector.main:app
```

For example, after preparing the appropriate PyTorch environment, install this
package with `pip install -e .` (or `pip install -e '.[dev]'` for tests).
The configured PyTorch dependencies target CUDA 12.8; use a compatible package
source and hardware. The detector also selects CPU if CUDA is unavailable.

The model is loaded during startup and may download pretrained weights on the
first run. Each Uvicorn worker loads its own copy, which can require substantial
memory. A model-loading failure prevents the service from starting.

## Detect objects

Send an image and one or more labels as multipart form fields. `threshold` is
optional, defaults to `0.1`, and must be between `0` and `1` inclusive.

```sh
curl -X POST http://127.0.0.1:8000/detect \
  -F 'image=@example.jpg' \
  -F 'labels=cat' \
  -F 'labels=dog' \
  -F 'threshold=0.2'
```

The response contains a `detections` array. Boxes contain pixel coordinates in
`[x_min, y_min, x_max, y_max]` order:

```json
{"detections": [{"label": "cat", "score": 0.9, "box": [1.0, 2.0, 3.0, 4.0]}]}
```

Invalid images return HTTP 400; missing or blank labels and invalid thresholds
return HTTP 422. No detections returns `{"detections": []}`.
