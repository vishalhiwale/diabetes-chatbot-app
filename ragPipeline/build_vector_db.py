import os
import pickle
import faiss
from sentence_transformers import SentenceTransformer
from langchain_text_splitters import RecursiveCharacterTextSplitter


DATA_DIR = "data"
VECTOR_DB_DIR = "vector_db"
MODEL_NAME = "all-MiniLM-L6-v2"   


def load_txt_file(filepath):
    with open(filepath, "r", encoding="utf-8") as f:
        return f.read()


def get_all_documents():
    docs = []
    for intent_folder in os.listdir(DATA_DIR):
        folder_path = os.path.join(DATA_DIR, intent_folder)

        if os.path.isdir(folder_path):
            txt_path = os.path.join(folder_path, "Data.txt")

            if os.path.exists(txt_path):
                content = load_txt_file(txt_path)
                docs.append((intent_folder, content))

    return docs


def chunk_text(intent, text):
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=800,
        chunk_overlap=150
    )

    chunks = splitter.split_text(text)

    chunked_docs = []
    for i, chunk in enumerate(chunks):
        chunked_docs.append({
            "intent": intent,
            "chunk_id": i,
            "text": chunk
        })

    return chunked_docs


def main():
    if not os.path.exists(VECTOR_DB_DIR):
        os.makedirs(VECTOR_DB_DIR)

    print("[INFO] Loading embedding model...")
    embedder = SentenceTransformer(MODEL_NAME)

    print("[INFO] Reading all Data.txt files...")
    docs = get_all_documents()

    all_chunks = []
    for intent, text in docs:
        chunks = chunk_text(intent, text)
        all_chunks.extend(chunks)

    print(f"[INFO] Total chunks created: {len(all_chunks)}")

    texts = [c["text"] for c in all_chunks]

    print("[INFO] Generating embeddings...")
    embeddings = embedder.encode(texts, show_progress_bar=True)

    dim = embeddings.shape[1]
    index = faiss.IndexFlatL2(dim)
    index.add(embeddings)

    faiss.write_index(index, os.path.join(VECTOR_DB_DIR, "diabetes.index"))

    with open(os.path.join(VECTOR_DB_DIR, "metadata.pkl"), "wb") as f:
        pickle.dump(all_chunks, f)

    print("[SUCCESS] Vector DB created successfully!")
    print("[FILES CREATED]")
    print(" - vector_db/diabetes.index")
    print(" - vector_db/metadata.pkl")


if __name__ == "__main__":
    main()