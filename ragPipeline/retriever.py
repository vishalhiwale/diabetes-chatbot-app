import os
import pickle
import faiss
from sentence_transformers import SentenceTransformer


# VECTOR_DB_DIR = "vector_db"
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
VECTOR_DB_DIR = os.path.join(BASE_DIR, "vector_db")
MODEL_NAME = "all-MiniLM-L6-v2"


class DiabetesRetriever:
    def __init__(self):
        self.index_path = os.path.join(VECTOR_DB_DIR, "diabetes.index")
        self.meta_path = os.path.join(VECTOR_DB_DIR, "metadata.pkl")

        if not os.path.exists(self.index_path):
            raise FileNotFoundError("FAISS index not found. Run build_vector_db.py first.")

        if not os.path.exists(self.meta_path):
            raise FileNotFoundError("metadata.pkl not found. Run build_vector_db.py first.")

        print("[INFO] Loading embedding model...")
        self.embedder = SentenceTransformer(MODEL_NAME)

        print("[INFO] Loading FAISS index...")
        self.index = faiss.read_index(self.index_path)

        print("[INFO] Loading metadata...")
        with open(self.meta_path, "rb") as f:
            self.metadata = pickle.load(f)

        print("[SUCCESS] Retriever loaded successfully!")

    def search(self, query, top_k=5, allowed_intents=None):
        query_embedding = self.embedder.encode([query])
        distances, indices = self.index.search(query_embedding, top_k * 10)

        results = []
        for dist, idx in zip(distances[0], indices[0]):
            if idx == -1:
                continue

            chunk = self.metadata[idx]

            if allowed_intents is not None and chunk["intent"] not in allowed_intents:
                continue

            chunk_with_score = chunk.copy()
            chunk_with_score["distance"] = float(dist)

            results.append(chunk_with_score)

            if len(results) >= top_k:
                break

        return results
