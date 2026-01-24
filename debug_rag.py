
import sys
import os
import pandas as pd

# Add project root to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.ai.rag_engine import get_engine
from backend.ingestion import storage

def debug_rag():
    # 1. Inspect File being loaded
    inst_id = "INSTITUTION1"
    file_path = storage.get_latest_file(inst_id)
    print(f"\n[DEBUG] Loading File: {file_path}")
    
    if file_path:
        df = pd.read_csv(file_path)
        print(f"[DEBUG] Found {len(df)} rows.")
        # Check 2024 analysis
        latest = df[df['year'] == 2024].iloc[0]
        print(f"[DEBUG] 2024 Extraction:\nYear: {latest['year']}\nStatus: {latest['approval_outcome']}\nAnalysis Snippet: {latest['detailed_analysis'][:50]}...")

    # 2. Inspect Vector Search
    print("\n[DEBUG] Initializing Engine...")
    engine = get_engine(inst_id)
    
    query = "hey"
    print(f"\n[DEBUG] Query: '{query}'")
    
    # Perform raw search with scores
    # 3. Inspect Vector Store Content
    print("\n[DEBUG] Inspecting Vector Store Index...")
    # Access the underlying FAISS index wrapper's docstore if possible, or just search generic
    all_docs = engine.vector_store.similarity_search("institution", k=5)
    for i, d in enumerate(all_docs):
        print(f"Doc {i}: Year={d.metadata['year']} | Branch={d.metadata['branch']}")

    print("[4] Singleton Test")
    print("--- Requesting Engine A ---")
    engine_a = get_engine("TKRC")
    
    print("--- Requesting Engine B (New Inst) ---")
    engine_b = get_engine("ANOTHER_COLLEGE")
    
    # Both should work instantly
    print("--- Querying Engine A ---")
    print(engine_a.query("why am i in conditional state ?"))

if __name__ == "__main__":
    # Just run the singleton test part
    print("[1] Singleton Test Start")
    # We fake the DB check for B to avoid crashing if it has no data
    # But get_engine handles initialization locally.
    engine_a = get_engine("TKRC")
    print(f"Engine A Model ID: {id(engine_a.model)}")
    
    engine_b = get_engine("TEST_INST")
    print(f"Engine B Model ID: {id(engine_b.model)}")
    
    if id(engine_a.model) == id(engine_b.model):
        print("[SUCCESS] Models share the same memory address!")
    else:
        print("[FAILURE] Models are duplicated!")
        
    print("--- Querying Engine A for Context Debug ---")
    print(engine_a.query("why am i in conditional state ?"))
