
import sys
import os
import unittest
from unittest.mock import patch, MagicMock

# Add project root to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.scoring import engine
import json

class TestNarrativeEngine(unittest.TestCase):

    @patch('backend.scoring.snapshot.storage.get_latest_file')
    def test_score_institution(self, mock_get_file):
        # Point to the actual file we generated
        project_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        csv_path = os.path.join(project_root, "2_INSTITUTION_10_years.csv")
        
        # Ensure it exists
        if not os.path.exists(csv_path):
            self.fail(f"Test data not found at {csv_path}. Please run simulation first.")
            
        mock_get_file.return_value = csv_path
        
        # Test scoring
        result = engine.score_institution("INSTITUTION1")
        
        # Basic checks
        self.assertIn("institution_id", result)
        self.assertEqual(result["institution_id"], "INSTITUTION1")
        self.assertIn("branches", result)
        
        # We expect 4 branches * 10 years = 40 results
        self.assertEqual(len(result["branches"]), 40)
        
        # Narrative checks
        first_branch = result["branches"][0]
        self.assertIn("narrative", first_branch)
        narrative = first_branch["narrative"]
        
        self.assertIn("status", narrative)
        self.assertIn("analysis", narrative)
        self.assertIn("score", narrative)
        
        print("\n--- NARRATIVE DEMO ---")
        print(f"Status: {narrative['status']}")
        print(f"Analysis: {narrative['analysis']}")
        print("----------------------\n")
        
        # Ensure analysis is not empty
        self.assertTrue(len(narrative["analysis"]) > 20)

if __name__ == '__main__':
    unittest.main()
