from datetime import datetime
import pandas as pd
from typing import List, Dict, Tuple
import os
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer, pipeline
from langchain.docstore.document import Document
from langchain_community.vectorstores import FAISS
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain.memory import ConversationBufferMemory
from backend.ingestion import storage
from backend.database.db import SessionLocal
from backend.database.models import InstitutionMetrics, ChatHistory



# AI CONFIGURATION
EMBEDDING_MODEL = "all-MiniLM-L6-v2"
LLM_MODEL = "Qwen/Qwen1.5-1.8B-Chat"

# OPTIMIZATION: Use all CPU cores
os.environ["OMP_NUM_THREADS"] = str(os.cpu_count()) 

# Global AI Resources (Singleton Pattern)
_GLOBAL_MODEL = None
_GLOBAL_TOKENIZER = None

def _load_global_llm():
    global _GLOBAL_MODEL, _GLOBAL_TOKENIZER
    if _GLOBAL_MODEL is None:
        print(f"[RAG] Loading Singleton Generative Model: {LLM_MODEL}...")
        _GLOBAL_TOKENIZER = AutoTokenizer.from_pretrained(LLM_MODEL, trust_remote_code=True)
        _GLOBAL_MODEL = AutoModelForCausalLM.from_pretrained(
            LLM_MODEL, 
            torch_dtype=torch.float32, # CPU friendly
            device_map="cpu",
            low_cpu_mem_usage=True,
            trust_remote_code=True
        )
        print("[RAG] Model Loaded into Memory (Shared).")

# ... (omitted) ...



class RAGEngine:
    def __init__(self, institution_id: str):
        self.institution_id = institution_id
        self.vector_store = None
        self.embeddings = HuggingFaceEmbeddings(model_name=EMBEDDING_MODEL)
        self.latest_year = 0
        self.file_path = None
        self.last_mtime = 0
        
        # Memory
        self.memory = ConversationBufferMemory(return_messages=True)
        
        # Ensure Model is Loaded (Singleton)
        _load_global_llm()
        self.tokenizer = _GLOBAL_TOKENIZER
        self.model = _GLOBAL_MODEL
        
        # Initialize Data
        self._initialize_db()
        
        # 4. Semantic Router (Statistical ML)
        # We embed "Concept Sentences" to define each intent.
        print("[RAG] Initializing Semantic Router...")
        self.intent_map = {
            "GREETING": "hello hi hey greetings good morning who are you",
            "ESCALATION": "I want to file a complaint report an error contact support speak to human wrong data",
            "ADVISORY": "what should I do suggest improvements give me advice plan action steps guide me",
            "ANALYSIS": "what is my status why rejected analysis score performance details"
        }
        self.intent_labels = list(self.intent_map.keys())
        self.intent_vectors = self.embeddings.embed_documents(list(self.intent_map.values()))
        print("[RAG] Semantic Router Ready.")

    def _initialize_db(self):
        """
        Loads data from MySQL, creates chunks, and builds the Vector DB.
        """
        session = SessionLocal()
        try:
            # 1. Load Data from MySQL
            records = session.query(InstitutionMetrics).filter(
                InstitutionMetrics.institution_id == self.institution_id
            ).all()

            if not records:
                print(f"[RAG] No data found in DB for {self.institution_id}")
                return
            
            # Find Latest Year
            self.latest_year = max(r.year for r in records)
            print(f"[RAG] Data Loaded. Latest Year: {self.latest_year}. Record count: {len(records)}")
            
            # 2. Convert Rows to Documents
            documents = []
            for row in records:
                content = f"""
                Year: {row.year}
                Branch: {row.branch}
                Status: {row.approval_outcome}
                Score: {row.compliance_score}
                Analysis: {row.detailed_analysis}
                """
                
                meta = {
                    "year": int(row.year),
                    "branch": row.branch,
                    "score": int(row.compliance_score)
                }
                documents.append(Document(page_content=content, metadata=meta))
                
            # 3. Create Vector Store
            self.vector_store = FAISS.from_documents(documents, self.embeddings)
            print(f"[RAG] Vector Database Refreshed from MySQL. Latest Year: {self.latest_year}")
            
        except Exception as e:
            print(f"[RAG ERROR] DB Load failed: {e}")
        finally:
            session.close()

    def _classify_intent(self, query: str) -> str:
        """
        Statistical Intent Classification using Cosine Similarity.
        """
        import numpy as np
        
        # Embed User Query
        query_vec = self.embeddings.embed_query(query)
        
        # Calculate Cosine Similarity with all Prototypes
        # Sim(A, B) = (A . B) / (||A|| * ||B||)
        # Since embeddings are normalized (usually), dot product works.
        scores = []
        for proto_vec in self.intent_vectors:
            score = np.dot(query_vec, proto_vec)
            scores.append(score)
            
        best_idx = np.argmax(scores)
        best_intent = self.intent_labels[best_idx]
        confidence = scores[best_idx]
        
        print(f"[ROUTER] Intent: {best_intent} (Confidence: {confidence:.2f})")
        
        # Fallback: If even the best match is weak, default to ANALYSIS
        if confidence < 0.2: 
            return "ANALYSIS"
            
        return best_intent

    def query_stream(self, user_query: str, user_id: int = None):
        """
        Generator that yields response tokens one by one.
        """
        from threading import Thread
        from transformers import TextIteratorStreamer
        
        # Auto-Refresh Check
        try:
            current_file = storage.get_latest_file(self.institution_id)
            if current_file and os.path.getmtime(current_file) > self.last_mtime:
                 self._initialize_db()
        except: pass

        if not self.vector_store:
             yield "System is connecting to the knowledge base..."
             return

        # 0. Intent Classification
        intent = self._classify_intent(user_query)
        
        # 1. Retrieval
        context_text = "No Data"
        try:
            # Simple context logic (same as non-stream)
            session = SessionLocal()
            records = session.query(InstitutionMetrics).filter(
                InstitutionMetrics.institution_id == self.institution_id,
                InstitutionMetrics.year == self.latest_year
            ).all()
            session.close()
            if records:
                 context_text = f"Report Year: {self.latest_year}\nDecision: {records[0].approval_outcome}\nAnalysis: {records[0].detailed_analysis}"
        except: pass

        if not records:
             print(f"[RAG WARNING] No context records found for {self.institution_id} in year {self.latest_year}")
        
        # 2. Prompt Construction
        system_prompt = f"""You are the AICTE Compliance Assistant. Your goal is to help institutions understand their approval status.
        
        CONTEXT DATA:
        {context_text}
        
        INSTRUCTIONS:
        - Use the specific data above to answer.
        - If 'Analysis' says 'No Data', explain that you cannot find their specific report yet.
        - Do not generic responses like 'As an AI language model'.
        - Be professional and direct.
        """
        
        prompt = f"<|im_start|>system\n{system_prompt}\n<|im_end|>\n<|im_start|>user\n{user_query}\n<|im_end|>\n<|im_start|>assistant\n"
        
        # 3. Streaming Generation
        inputs = self.tokenizer(prompt, return_tensors="pt")
        streamer = TextIteratorStreamer(self.tokenizer, skip_prompt=True, skip_special_tokens=True)
        generation_kwargs = dict(inputs, streamer=streamer, max_new_tokens=400, temperature=0.3)
        
        thread = Thread(target=self.model.generate, kwargs=generation_kwargs)
        thread.start()
        
        full_response = ""
        for new_text in streamer:
            full_response += new_text
            yield new_text
            
        # Logging (Post-generation)
        try:
             session = SessionLocal()
             new_log = ChatHistory(institution_id=self.institution_id, user_id=user_id, query=user_query, response=full_response)
             session.add(new_log)
             session.commit()
             session.close()
        except: pass

    def query(self, user_query: str, user_id: int = None) -> str:
        # Fallback to non-streaming if needed, or just consume the stream
        response = ""
        for token in self.query_stream(user_query, user_id):
            response += token
        return response

# Singleton
_engines = {}
def get_engine(institution_id: str) -> RAGEngine:
    if institution_id not in _engines:
        _engines[institution_id] = RAGEngine(institution_id)
    return _engines[institution_id]
