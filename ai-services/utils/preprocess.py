from PIL import Image
import numpy as np

TARGET_SIZE = (224, 224)

def preprocess_image(image_path: str) -> np.ndarray:
    img = Image.open(image_path).convert('RGB')
    img = img.resize(TARGET_SIZE)
    arr = np.array(img) / 255.0
    return np.expand_dims(arr, axis=0)  # shape: (1, 224, 224, 3)