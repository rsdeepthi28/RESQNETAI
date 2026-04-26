from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
import tensorflow as tf
from tensorflow.keras.applications import MobileNetV2
from tensorflow.keras.applications.mobilenet_v2 import preprocess_input
from tensorflow.keras.preprocessing import image as keras_image
import cv2
import os
import base64
from PIL import Image
import io

app = Flask(__name__)
CORS(app)

# ─── CONFIG ───────────────────────────────────────────────────────────────────
LABELS        = ['No Damage', 'Minor', 'Moderate', 'Severe']
IMG_SIZE      = (224, 224)
HEATMAP_DIR   = 'uploads/heatmaps'
UPLOAD_DIR    = 'uploads'
os.makedirs(HEATMAP_DIR, exist_ok=True)
os.makedirs(UPLOAD_DIR,  exist_ok=True)

# ─── MODEL SETUP ──────────────────────────────────────────────────────────────
# Using MobileNetV2 with ImageNet pretrained weights as feature extractor
# For demo: we use a heuristic on top of feature distances to simulate
# damage classification. For production: fine-tune on labeled damage data.

print("[ResQNet AI] Loading MobileNetV2 with ImageNet weights...")
base_model = MobileNetV2(weights='imagenet', include_top=False, input_shape=(224, 224, 3))
feature_model = tf.keras.Model(
    inputs=base_model.input,
    outputs=base_model.output
)

# Full model for Grad-CAM (with classification head)
full_model = tf.keras.Sequential([
    base_model,
    tf.keras.layers.GlobalAveragePooling2D(),
    tf.keras.layers.Dense(256, activation='relu'),
    tf.keras.layers.Dropout(0.3),
    tf.keras.layers.Dense(4, activation='softmax')
])
full_model.build((None, 224, 224, 3))
print("[ResQNet AI] Model ready. Last conv layer: out_relu")

# ─── IMAGE PROCESSING ──────────────────────────────────────────────────────────
def load_and_preprocess(img_path):
    img = keras_image.load_img(img_path, target_size=IMG_SIZE)
    arr = keras_image.img_to_array(img)
    arr = np.expand_dims(arr, axis=0)
    return preprocess_input(arr.copy()), arr  # preprocessed, raw

def classify_damage(img_path):
    """
    Uses MobileNetV2 features + visual heuristics to classify damage.
    ImageNet features capture texture/structure patterns that correlate
    with building damage (rubble, cracks, debris textures).
    """
    processed, raw = load_and_preprocess(img_path)

    # Extract high-level features
    features = feature_model.predict(processed, verbose=0)  # (1, 7, 7, 1280)
    feat_flat = features.flatten()

    # Use statistical properties of feature activations as damage proxy
    # Damaged structures activate different high-level features than intact ones
    feat_mean   = float(np.mean(feat_flat))
    feat_std    = float(np.std(feat_flat))
    feat_max    = float(np.max(feat_flat))
    feat_sparse = float(np.sum(feat_flat > 0.5) / len(feat_flat))  # activation density

    # Image-level statistics (texture complexity correlates with damage)
    img_array = raw[0].astype(np.uint8)
    gray      = cv2.cvtColor(img_array, cv2.COLOR_RGB2GRAY)
    edges     = cv2.Canny(gray, 50, 150)
    edge_density = float(np.sum(edges > 0) / edges.size)

    # Laplacian variance — high = complex texture (rubble, debris)
    lap_var = float(cv2.Laplacian(gray, cv2.CV_64F).var())
    lap_norm = min(1.0, lap_var / 2000.0)

    # Color variance — damaged scenes tend to have more color chaos
    color_var = float(np.std(img_array))
    color_norm = min(1.0, color_var / 80.0)

    # Composite damage score (0-1)
    damage_score = (
        0.30 * lap_norm +
        0.25 * edge_density * 3 +
        0.25 * color_norm +
        0.20 * feat_sparse
    )
    damage_score = min(1.0, damage_score)

    # Map to categories
    if damage_score < 0.20:
        label, base_severity = 'No Damage', 5
    elif damage_score < 0.45:
        label, base_severity = 'Minor', 30
    elif damage_score < 0.70:
        label, base_severity = 'Moderate', 58
    else:
        label, base_severity = 'Severe', 82

    # Severity score within category range
    severity = int(base_severity + (damage_score * 18))
    severity = min(100, max(0, severity))

    # Build probability distribution
    label_idx  = LABELS.index(label)
    confidence = 0.60 + damage_score * 0.35
    confidence = min(0.97, confidence)
    probs      = [0.05] * 4
    probs[label_idx] = confidence
    remaining  = 1.0 - confidence
    other_idx  = [i for i in range(4) if i != label_idx]
    for i, idx in enumerate(other_idx):
        probs[idx] = remaining * [0.5, 0.3, 0.2][i]

    return {
        'damage_category': label,
        'severity_score':  severity,
        'confidence':      round(confidence, 4),
        'damage_score':    round(damage_score, 4),
        'all_scores':      {LABELS[i]: round(probs[i], 4) for i in range(4)},
        'diagnostics': {
            'edge_density':  round(edge_density, 4),
            'texture_complexity': round(lap_norm, 4),
            'color_variance': round(color_norm, 4),
            'feature_density': round(feat_sparse, 4)
        }
    }

# ─── GRAD-CAM ─────────────────────────────────────────────────────────────────
def generate_gradcam(img_path, record_id):
    try:
        processed, raw = load_and_preprocess(img_path)

        # Grad-CAM using the base model's last conv layer
        grad_model = tf.keras.Model(
            inputs=base_model.input,
            outputs=[base_model.get_layer('out_relu').output, base_model.output]
        )

        with tf.GradientTape() as tape:
            conv_out, preds = grad_model(processed)
            # Use max activation channel as proxy for "damage attention"
            top_class = tf.argmax(tf.reduce_mean(conv_out, axis=[1, 2])[0])
            class_channel = conv_out[0, :, :, top_class]

        grads   = tape.gradient(class_channel, conv_out)
        weights = tf.reduce_mean(grads, axis=[0, 1, 2])
        cam     = tf.reduce_sum(conv_out[0] * weights, axis=-1).numpy()

        # Normalize
        cam = np.maximum(cam, 0)
        if cam.max() > 0:
            cam = cam / cam.max()

        # Resize to image size
        cam_resized = cv2.resize(cam, (IMG_SIZE[1], IMG_SIZE[0]))
        heatmap_colored = cv2.applyColorMap(np.uint8(255 * cam_resized), cv2.COLORMAP_JET)

        # Overlay on original image
        orig_img = cv2.resize(
            cv2.cvtColor(raw[0].astype(np.uint8), cv2.COLOR_RGB2BGR),
            IMG_SIZE
        )
        superimposed = cv2.addWeighted(orig_img, 0.55, heatmap_colored, 0.45, 0)

        # Save
        heatmap_path = os.path.join(HEATMAP_DIR, f'{record_id}_heatmap.jpg')
        cv2.imwrite(heatmap_path, superimposed)
        return f'/{heatmap_path}'

    except Exception as e:
        print(f"[Grad-CAM] Warning: {e}")
        return None

# ─── ROUTES ───────────────────────────────────────────────────────────────────
@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'ok',
        'model': 'MobileNetV2-ImageNet',
        'labels': LABELS,
        'version': '1.0'
    })

@app.route('/predict', methods=['POST'])
def predict():
    data       = request.get_json()
    image_path = data.get('image_path')
    record_id  = data.get('record_id', 'unknown')

    if not image_path or not os.path.exists(image_path):
        return jsonify({'error': f'Image not found at: {image_path}'}), 400

    try:
        print(f"[ResQNet AI] Processing: {image_path}")
        result      = classify_damage(image_path)
        heatmap_url = generate_gradcam(image_path, record_id)
        result['heatmap_url'] = heatmap_url

        print(f"[ResQNet AI] Result: {result['damage_category']} (score={result['severity_score']})")
        return jsonify(result)

    except Exception as e:
        print(f"[ResQNet AI] Error: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/predict-base64', methods=['POST'])
def predict_base64():
    """Alternative endpoint: accepts base64 image directly"""
    data     = request.get_json()
    b64_data = data.get('image_base64')
    record_id = data.get('record_id', 'unknown')

    if not b64_data:
        return jsonify({'error': 'No image_base64 provided'}), 400

    try:
        # Decode and save temp file
        img_bytes = base64.b64decode(b64_data.split(',')[-1])
        img       = Image.open(io.BytesIO(img_bytes)).convert('RGB')
        tmp_path  = os.path.join(UPLOAD_DIR, f'tmp_{record_id}.jpg')
        img.save(tmp_path)

        result      = classify_damage(tmp_path)
        heatmap_url = generate_gradcam(tmp_path, record_id)
        result['heatmap_url'] = heatmap_url

        os.remove(tmp_path)
        return jsonify(result)

    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    print("[ResQNet AI] Starting Flask AI Microservice on port 5001")
    app.run(host='0.0.0.0', port=5001, debug=False)