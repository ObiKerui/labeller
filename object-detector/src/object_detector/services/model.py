import torch
from PIL import Image
from transformers import Owlv2ForObjectDetection, Owlv2Processor


class OWLv2Detector:
    def __init__(
        self,
        model_name: str = "google/owlv2-base-patch16-ensemble",
    ):
        self.device = "cuda" if torch.cuda.is_available() else "cpu"

        self.processor = Owlv2Processor.from_pretrained(model_name)
        self.model = Owlv2ForObjectDetection.from_pretrained(model_name)

        self.model.to(self.device)
        self.model.eval()

        print(f"Loaded {model_name} on {self.device}")

    @torch.inference_mode()
    def detect(
        self,
        image: Image.Image,
        labels: list[str],
        threshold: float = 0.1,
    ) -> list[dict]:
        image = image.convert("RGB")

        inputs = self.processor(
            text=[labels],
            images=image,
            return_tensors="pt",
        ).to(self.device)

        outputs = self.model(**inputs)

        results = self.processor.image_processor.post_process_object_detection(
            outputs,
            target_sizes=[(image.height, image.width)],
            threshold=threshold,
        )[0]

        detections = []

        for box, score, label_index in zip(
            results["boxes"],
            results["scores"],
            results["labels"],
        ):
            detections.append(
                {
                    "label": labels[label_index.item()],
                    "score": round(score.item(), 4),
                    "box": [round(value, 2) for value in box.tolist()],
                }
            )

        return detections
