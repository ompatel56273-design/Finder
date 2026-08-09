"""
╔══════════════════════════════════════════════════════════════════╗
║            FINDER AI — Visual Product Recognition Engine        ║
║                                                                  ║
║  CLIP + FAISS vector search + OCR fallback                       ║
║  Port: 5001                                                      ║
╚══════════════════════════════════════════════════════════════════╝
"""

import os
import re
import io
import time
import logging
from pathlib import Path

import cv2
import clip
import faiss
import torch
import numpy as np
import pytesseract
import mysql.connector
from PIL import Image
from flask import Flask, request, jsonify
from flask_cors import CORS

# ════════════════════════════════════════════════════════════════
# CONFIGURATION
# ════════════════════════════════════════════════════════════════

DB_CONFIG = {
    "host": os.getenv("DB_HOST", "localhost"),
    "user": os.getenv("DB_USER", "root"),
    "password": os.getenv("DB_PASSWORD", ""),
    "database": os.getenv("DB_NAME", "om_db123"),
}

# Path to the backend Images folder (relative to this script)
BACKEND_DIR = Path(__file__).resolve().parent.parent / "backend"
IMAGES_DIR = BACKEND_DIR / "Images"

# CLIP model
CLIP_MODEL_NAME = "ViT-B/32"

# Similarity threshold — above this we trust the vector match
SIMILARITY_THRESHOLD = 0.50

# File upload limits
MAX_IMAGE_SIZE_MB = 5
ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "webp", "bmp", "gif", "tiff"}

# Server
PORT = 5001

# ════════════════════════════════════════════════════════════════
# LOGGING
# ════════════════════════════════════════════════════════════════

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s │ %(levelname)-7s │ %(message)s",
    datefmt="%H:%M:%S",
)
log = logging.getLogger("FinderAI")

# ════════════════════════════════════════════════════════════════
# FLASK APP
# ════════════════════════════════════════════════════════════════

app = Flask(__name__)
CORS(app)

# ════════════════════════════════════════════════════════════════
# GLOBAL STATE
# ════════════════════════════════════════════════════════════════

device = "cuda" if torch.cuda.is_available() else "cpu"
clip_model = None
clip_preprocess = None
faiss_index = None
image_id_map = []        # index → image_ID mapping
image_path_map = {}      # image_ID → image_path mapping
embeddings_cache = {}    # image_ID → embedding vector (for rebuild)

# ════════════════════════════════════════════════════════════════
# DATABASE HELPERS
# ════════════════════════════════════════════════════════════════

def get_db():
    """Create a fresh MySQL connection."""
    return mysql.connector.connect(**DB_CONFIG)


def fetch_all_images():
    """Fetch all rows from the Images table."""
    conn = get_db()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT image_ID, image_name, image_path FROM Images")
    rows = cursor.fetchall()
    cursor.close()
    conn.close()
    return rows


def search_products_by_image_id(image_id):
    """
    Given an image_ID, search ALL 7 product tables for items
    that reference this image. Returns a combined product list
    with the same shape the frontend expects.
    """
    conn = get_db()
    cursor = conn.cursor(dictionary=True)
    products = []

    # ── Product Items ────────────────────────────────────────
    cursor.execute("""
        SELECT p.product_ID, p.product_name, p.product_price,
               p.shop_ID, p.image_ID, s.shop_name,
               a.latitude, a.longitude, i.image_path
        FROM product_items p
        JOIN shop s ON p.shop_ID = s.shop_ID
        JOIN address a ON p.add_ID = a.add_ID
        LEFT JOIN Images i ON p.image_ID = i.image_ID
        WHERE p.image_ID = %s
    """, (image_id,))
    for r in cursor.fetchall():
        products.append(r)

    # ── Food Items ───────────────────────────────────────────
    cursor.execute("""
        SELECT f.food_ID, f.food_name AS product_name,
               f.food_price AS product_price,
               f.shop_ID, f.image_ID, s.shop_name,
               a.latitude, a.longitude, i.image_path
        FROM food_items f
        JOIN shop s ON f.shop_ID = s.shop_ID
        JOIN address a ON f.add_ID = a.add_ID
        LEFT JOIN Images i ON f.image_ID = i.image_ID
        WHERE f.image_ID = %s
    """, (image_id,))
    for r in cursor.fetchall():
        products.append(r)

    # ── Architecture Items ───────────────────────────────────
    cursor.execute("""
        SELECT a2.architecture_ID, a2.architecture_name AS product_name,
               a2.architecture_price AS product_price,
               a2.shop_ID, a2.image_ID, s.shop_name,
               a.latitude, a.longitude, i.image_path
        FROM architecture_items a2
        JOIN shop s ON a2.shop_ID = s.shop_ID
        JOIN address a ON a2.add_ID = a.add_ID
        LEFT JOIN Images i ON a2.image_ID = i.image_ID
        WHERE a2.image_ID = %s
    """, (image_id,))
    for r in cursor.fetchall():
        products.append(r)

    # ── Tools Items ──────────────────────────────────────────
    cursor.execute("""
        SELECT t.tool_ID, t.tool_name AS product_name,
               t.tool_price AS product_price,
               t.shop_ID, t.image_ID, s.shop_name,
               a.latitude, a.longitude, i.image_path
        FROM tools_items t
        JOIN shop s ON t.shop_ID = s.shop_ID
        JOIN address a ON t.add_ID = a.add_ID
        LEFT JOIN Images i ON t.image_ID = i.image_ID
        WHERE t.image_ID = %s
    """, (image_id,))
    for r in cursor.fetchall():
        products.append(r)

    # ── Electric Items ───────────────────────────────────────
    cursor.execute("""
        SELECT e.ele_ID, e.ele_name AS product_name,
               e.ele_price AS product_price,
               e.shop_ID, e.image_ID, s.shop_name,
               a.latitude, a.longitude, i.image_path
        FROM electric_items e
        JOIN shop s ON e.shop_ID = s.shop_ID
        JOIN address a ON e.add_ID = a.add_ID
        LEFT JOIN Images i ON e.image_ID = i.image_ID
        WHERE e.image_ID = %s
    """, (image_id,))
    for r in cursor.fetchall():
        products.append(r)

    # ── Agriculture Items ────────────────────────────────────
    cursor.execute("""
        SELECT ag.agriculture_ID, ag.agriculture_name AS product_name,
               ag.agriculture_price AS product_price,
               ag.shop_ID, ag.image_ID, s.shop_name,
               a.latitude, a.longitude, i.image_path
        FROM agriculture_items ag
        JOIN shop s ON ag.shop_ID = s.shop_ID
        JOIN address a ON ag.add_ID = a.add_ID
        LEFT JOIN Images i ON ag.image_ID = i.image_ID
        WHERE ag.image_ID = %s
    """, (image_id,))
    for r in cursor.fetchall():
        products.append(r)

    # ── Medical Items ────────────────────────────────────────
    cursor.execute("""
        SELECT m.med_ID, m.med_name AS product_name,
               m.med_price AS product_price,
               m.shop_ID, m.image_ID, s.shop_name,
               a.latitude, a.longitude, i.image_path
        FROM medical_items m
        JOIN shop s ON m.shop_ID = s.shop_ID
        JOIN address a ON m.add_ID = a.add_ID
        LEFT JOIN Images i ON m.image_ID = i.image_ID
        WHERE m.image_ID = %s
    """, (image_id,))
    for r in cursor.fetchall():
        products.append(r)

    cursor.close()
    conn.close()
    return products


def search_products_by_keyword(keyword):
    """
    Text-based search across ALL 7 product tables.
    Returns combined results matching the keyword.
    """
    conn = get_db()
    cursor = conn.cursor(dictionary=True)
    products = []
    like = f"%{keyword}%"

    queries = [
        ("product_items", "product_name", "product_price", "p"),
        ("food_items", "food_name", "food_price", "f"),
        ("architecture_items", "architecture_name", "architecture_price", "a2"),
        ("tools_items", "tool_name", "tool_price", "t"),
        ("electric_items", "ele_name", "ele_price", "e"),
        ("agriculture_items", "agriculture_name", "agriculture_price", "ag"),
        ("medical_items", "med_name", "med_price", "m"),
    ]

    for table, name_col, price_col, alias in queries:
        try:
            # Determine the ID and add_ID column names
            id_col = {
                "product_items": "product_ID",
                "food_items": "food_ID",
                "architecture_items": "architecture_ID",
                "tools_items": "tool_ID",
                "electric_items": "ele_ID",
                "agriculture_items": "agriculture_ID",
                "medical_items": "med_ID",
            }[table]

            sql = f"""
                SELECT {alias}.{id_col},
                       {alias}.{name_col} AS product_name,
                       {alias}.{price_col} AS product_price,
                       {alias}.shop_ID, {alias}.image_ID,
                       s.shop_name,
                       ad.latitude, ad.longitude,
                       i.image_path
                FROM {table} {alias}
                JOIN shop s ON {alias}.shop_ID = s.shop_ID
                JOIN address ad ON {alias}.add_ID = ad.add_ID
                LEFT JOIN Images i ON {alias}.image_ID = i.image_ID
                WHERE {alias}.{name_col} LIKE %s
            """
            cursor.execute(sql, (like,))
            for r in cursor.fetchall():
                products.append(r)
        except Exception as e:
            log.warning(f"Keyword search skip ({table}): {e}")

    cursor.close()
    conn.close()
    return products


# ════════════════════════════════════════════════════════════════
# IMAGE PREPROCESSING (OpenCV)
# ════════════════════════════════════════════════════════════════

def preprocess_image_cv(pil_image):
    """
    OpenCV-based preprocessing:
    - Convert to RGB
    - Resize to 224×224
    - Light denoising
    - Normalize brightness
    """
    # PIL → numpy BGR (OpenCV format)
    img_array = np.array(pil_image)

    # Ensure RGB
    if len(img_array.shape) == 2:
        img_array = cv2.cvtColor(img_array, cv2.COLOR_GRAY2RGB)
    elif img_array.shape[2] == 4:
        img_array = cv2.cvtColor(img_array, cv2.COLOR_RGBA2RGB)

    # Convert to BGR for OpenCV processing
    bgr = cv2.cvtColor(img_array, cv2.COLOR_RGB2BGR)

    # Resize
    bgr = cv2.resize(bgr, (224, 224), interpolation=cv2.INTER_AREA)

    # Denoise (light)
    bgr = cv2.fastNlMeansDenoisingColored(bgr, None, 5, 5, 7, 21)

    # Convert back to RGB → PIL
    rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
    return Image.fromarray(rgb)


# ════════════════════════════════════════════════════════════════
# CLIP EMBEDDING
# ════════════════════════════════════════════════════════════════

def generate_embedding(pil_image):
    """Generate a 512-d CLIP embedding for a PIL image."""
    t0 = time.time()

    # Preprocess with OpenCV first, then CLIP transform
    preprocessed = preprocess_image_cv(pil_image)
    tensor = clip_preprocess(preprocessed).unsqueeze(0).to(device)

    with torch.no_grad():
        embedding = clip_model.encode_image(tensor)

    # L2 normalize for cosine similarity
    embedding = embedding / embedding.norm(dim=-1, keepdim=True)
    vec = embedding.cpu().numpy().flatten().astype("float32")

    elapsed = (time.time() - t0) * 1000
    log.info(f"Embedding generated in {elapsed:.1f}ms  (dim={vec.shape[0]})")
    return vec


# ════════════════════════════════════════════════════════════════
# FAISS INDEX MANAGEMENT
# ════════════════════════════════════════════════════════════════

def build_faiss_index():
    """
    Load all images from DB, generate CLIP embeddings, and
    build a FAISS index for cosine similarity search.
    """
    global faiss_index, image_id_map, image_path_map, embeddings_cache

    log.info("Building FAISS index from database images...")
    t0 = time.time()

    rows = fetch_all_images()
    log.info(f"Found {len(rows)} images in DB")

    embeddings_list = []
    image_id_map = []
    image_path_map = {}

    for row in rows:
        img_id = row["image_ID"]
        img_path = row["image_path"]  # e.g. "Images/filename.jpg"
        full_path = BACKEND_DIR / img_path

        image_path_map[img_id] = img_path

        if not full_path.exists():
            log.warning(f"Image file not found: {full_path}")
            continue

        try:
            pil_img = Image.open(full_path).convert("RGB")
            vec = generate_embedding(pil_img)
            embeddings_list.append(vec)
            image_id_map.append(img_id)
            embeddings_cache[img_id] = vec
        except Exception as e:
            log.error(f"Failed to process {img_id}: {e}")

    if not embeddings_list:
        log.warning("No images processed — FAISS index is empty")
        faiss_index = faiss.IndexFlatIP(512)  # empty index
        return

    # Stack into matrix and build FAISS inner-product index
    # (cosine similarity on L2-normalized vectors = inner product)
    matrix = np.vstack(embeddings_list).astype("float32")
    faiss.normalize_L2(matrix)  # ensure normalized

    faiss_index = faiss.IndexFlatIP(matrix.shape[1])
    faiss_index.add(matrix)

    elapsed = time.time() - t0
    log.info(
        f"✅ FAISS index built: {faiss_index.ntotal} vectors, "
        f"{matrix.shape[1]}d, took {elapsed:.1f}s"
    )


def search_faiss(query_vec, top_k=5):
    """
    Search the FAISS index. Returns list of (image_id, similarity).
    """
    if faiss_index is None or faiss_index.ntotal == 0:
        return []

    query = query_vec.reshape(1, -1).astype("float32")
    faiss.normalize_L2(query)

    distances, indices = faiss_index.search(query, min(top_k, faiss_index.ntotal))

    results = []
    for dist, idx in zip(distances[0], indices[0]):
        if idx < 0 or idx >= len(image_id_map):
            continue
        results.append((image_id_map[idx], float(dist)))

    return results


# ════════════════════════════════════════════════════════════════
# OCR FALLBACK
# ════════════════════════════════════════════════════════════════

def extract_text_ocr(pil_image):
    """
    Extract text from image using pytesseract.
    Clean and return the first meaningful keyword.
    """
    t0 = time.time()

    try:
        text = pytesseract.image_to_string(pil_image)
    except Exception as e:
        log.error(f"OCR error: {e}")
        return ""

    # Clean: lowercase, remove symbols, collapse whitespace
    text = text.lower()
    text = re.sub(r"[^a-z0-9\s]", "", text)
    text = re.sub(r"\s+", " ", text).strip()

    elapsed = (time.time() - t0) * 1000
    log.info(f"OCR extracted in {elapsed:.1f}ms: '{text[:80]}'")

    return text


# ════════════════════════════════════════════════════════════════
# VALIDATION HELPERS
# ════════════════════════════════════════════════════════════════

def allowed_file(filename):
    """Check if the file extension is allowed."""
    if "." not in filename:
        return False
    ext = filename.rsplit(".", 1)[1].lower()
    return ext in ALLOWED_EXTENSIONS


def convert_decimals(obj):
    """Convert Decimal and other non-serializable types in query results."""
    import decimal
    if isinstance(obj, list):
        return [convert_decimals(item) for item in obj]
    elif isinstance(obj, dict):
        return {k: convert_decimals(v) for k, v in obj.items()}
    elif isinstance(obj, decimal.Decimal):
        return float(obj)
    return obj


# ════════════════════════════════════════════════════════════════
# API ENDPOINTS
# ════════════════════════════════════════════════════════════════

@app.route("/scan-image", methods=["POST"])
def scan_image():
    """
    POST /scan-image
    Input: multipart/form-data with 'image' file
    Output: JSON with matched products or OCR fallback results
    """
    log.info("━━━ /scan-image request received ━━━")

    # ── Validate file ────────────────────────────────────────
    if "image" not in request.files:
        return jsonify({"error": "No image file provided"}), 400

    file = request.files["image"]
    if file.filename == "":
        return jsonify({"error": "Empty filename"}), 400

    if not allowed_file(file.filename):
        return jsonify({
            "error": f"Invalid file type. Allowed: {', '.join(ALLOWED_EXTENSIONS)}"
        }), 400

    # Read file bytes and check size
    file_bytes = file.read()
    if len(file_bytes) > MAX_IMAGE_SIZE_MB * 1024 * 1024:
        return jsonify({
            "error": f"File too large. Maximum: {MAX_IMAGE_SIZE_MB}MB"
        }), 400

    try:
        pil_image = Image.open(io.BytesIO(file_bytes)).convert("RGB")
    except Exception as e:
        log.error(f"Cannot open image: {e}")
        return jsonify({"error": "Cannot read image file"}), 400

    log.info(f"Image: {file.filename} ({len(file_bytes)/1024:.1f}KB, {pil_image.size})")

    # ── Step 1: Generate CLIP embedding ──────────────────────
    try:
        query_vec = generate_embedding(pil_image)
    except Exception as e:
        log.error(f"Embedding generation failed: {e}")
        return jsonify({"error": "Embedding generation failed"}), 500

    # ── Step 2: FAISS vector search ──────────────────────────
    matches = search_faiss(query_vec, top_k=5)
    log.info(f"FAISS results: {[(m[0], round(m[1], 4)) for m in matches]}")

    # Try ALL matches (best first) to find linked products
    for img_id, sim in matches:
        log.info(f"Checking image_id={img_id}, similarity={sim:.4f}")

        products = search_products_by_image_id(img_id)
        products = convert_decimals(products)

        if products:
            match_type = "vector_match" if sim >= SIMILARITY_THRESHOLD else "possible_match"
            log.info(f"✅ Found {len(products)} products via {match_type} (sim={sim:.4f})")
            return jsonify({
                "type": match_type,
                "image_id": str(img_id),
                "similarity": round(sim, 4),
                "products": products,
            })

    log.info("No products found via vector search — trying OCR")

    # ── Step 3: OCR Fallback ─────────────────────────────────
    ocr_text = extract_text_ocr(pil_image)

    if ocr_text:
        words = ocr_text.split()
        keywords = [w for w in words if len(w) > 2][:3]
        search_term = " ".join(keywords) if keywords else ocr_text[:30]
        log.info(f"OCR search term: '{search_term}'")

        products = search_products_by_keyword(search_term)
        products = convert_decimals(products)

        if not products and len(keywords) > 1:
            for word in keywords:
                products = search_products_by_keyword(word)
                products = convert_decimals(products)
                if products:
                    search_term = word
                    break

        if products:
            return jsonify({
                "type": "text_search",
                "search_term": search_term,
                "products": products,
            })

    # ── Step 4: Last resort — return best match info anyway ──
    if matches:
        best_id, best_sim = matches[0]
        log.info(f"Last resort: returning best match {best_id} (sim={best_sim:.4f})")
        # Try to get ANY products from DB as suggestions
        all_products = search_products_by_keyword("")
        all_products = convert_decimals(all_products)
        return jsonify({
            "type": "best_effort",
            "image_id": str(best_id),
            "similarity": round(best_sim, 4),
            "products": all_products[:10],
        })

    log.info("No match found at all")
    return jsonify({
        "type": "no_match",
        "products": [],
        "message": "No visual or text match found",
    })


@app.route("/health", methods=["GET"])
def health():
    """Health check endpoint."""
    return jsonify({
        "status": "ok",
        "model": CLIP_MODEL_NAME,
        "device": device,
        "index_size": faiss_index.ntotal if faiss_index else 0,
        "images_loaded": len(image_id_map),
    })


@app.route("/rebuild-index", methods=["POST"])
def rebuild_index():
    """Force rebuild the FAISS index from current DB images."""
    try:
        build_faiss_index()
        return jsonify({
            "status": "ok",
            "index_size": faiss_index.ntotal,
        })
    except Exception as e:
        log.error(f"Rebuild failed: {e}")
        return jsonify({"error": str(e)}), 500


# ════════════════════════════════════════════════════════════════
# STARTUP
# ════════════════════════════════════════════════════════════════

def initialize():
    """Load CLIP model and build FAISS index on startup."""
    global clip_model, clip_preprocess

    log.info("=" * 60)
    log.info("  FINDER AI  —  Visual Recognition Engine")
    log.info("=" * 60)
    log.info(f"Device:       {device}")
    log.info(f"CLIP model:   {CLIP_MODEL_NAME}")
    log.info(f"Images dir:   {IMAGES_DIR}")
    log.info(f"Database:     {DB_CONFIG['database']}@{DB_CONFIG['host']}")

    # ── Load CLIP ────────────────────────────────────────────
    log.info("Loading CLIP model...")
    t0 = time.time()
    clip_model, clip_preprocess = clip.load(CLIP_MODEL_NAME, device=device)
    clip_model.eval()
    elapsed = time.time() - t0
    log.info(f"✅ CLIP loaded in {elapsed:.1f}s")

    # ── Build FAISS index ────────────────────────────────────
    try:
        build_faiss_index()
    except Exception as e:
        log.error(f"FAISS build failed (will retry on first request): {e}")


# ════════════════════════════════════════════════════════════════
# MAIN
# ════════════════════════════════════════════════════════════════

if __name__ == "__main__":
    initialize()
    log.info(f"🚀 Finder AI listening on port {PORT}")
    app.run(host="0.0.0.0", port=PORT, debug=False)