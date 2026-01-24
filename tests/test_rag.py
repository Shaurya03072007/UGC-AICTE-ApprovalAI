
import sys
import os
import unittest
from unittest.mock import patch

# Add project root to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.ai.rag_engine import get_engine

class TestRAGEngine(unittest.TestCase):
    def setUp(self):
        self.institution = "INSTITUTION1"
        self.project_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        self.csv_path = os.path.join(self.project_root, "2_INSTITUTION_10_years.csv")

    @patch('backend.ingestion.storage.get_latest_file')
    def test_semantic_query(self, mock_get_file):
        # Mock the file path to point to our generated CSV
        mock_get_file.return_value = self.csv_path
        
        print("\n--- INITIALIZING RAG ENGINE (First load takes time) ---")
        engine = get_engine(self.institution)
        
        # Force re-initialization for test since it's cached
        engine._initialize_db()
        
        # 1. Ask about Current Status (Should match 2024 "Conditional" or "Rejected")
        query1 = "What is my current status?"
        print(f"\nQUERY: {query1}")
        response1 = engine.query(query1)
        print(f"RESPONSE:\n{response1}")
        
        # 2. Ask "Why?" (Context/Memory Check)
        query2 = "Why?"
        print(f"\nQUERY: {query2}")
        response2 = engine.query(query2) 
        print(f"RESPONSE:\n{response2}")
        
        # 3. Verify Memory
        history = engine.memory.load_memory_variables({})
        print(f"\nMEMORY DUMP: {history}")
        self.assertGreater(len(history['history']), 1)

if __name__ == '__main__':
    unittest.main()
