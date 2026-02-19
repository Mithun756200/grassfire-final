#!/usr/bin/env python3
"""Test Ollama connection"""

import requests
import sys

def test_ollama_connection():
    """Test if Ollama is running and model is available"""
    
    print("🔍 Testing Ollama connection...")
    
    # Test 1: Check if Ollama is running
    try:
        response = requests.get("http://localhost:11434/api/tags", timeout=5)
        if response.status_code == 200:
            print("✅ Ollama is running")
        else:
            print("❌ Ollama returned error")
            return False
    except requests.exceptions.ConnectionError:
        print("❌ Ollama is not running")
        print("   Start it with: ollama serve")
        return False
    except Exception as e:
        print(f"❌ Error: {e}")
        return False
    
    # Test 2: Check if model is available
    models = response.json().get("models", [])
    model_names = [m["name"] for m in models]
    
    target_model = "hf.co/bartowski/Qwen2.5-14B-Instruct-GGUF:Q3_K_L"
    
    if target_model in model_names:
        print(f"✅ {target_model} model is available")
    else:
        print(f"❌ {target_model} model not found")
        print("   Available models:", model_names)
        return False
    
    # Test 3: Test generation
    print("🧪 Testing model generation...")
    try:
        response = requests.post(
            "http://localhost:11434/api/generate",
            json={
                "model": "hf.co/bartowski/Qwen2.5-14B-Instruct-GGUF:Q3_K_L",
                "prompt": "Say 'Hello from Qwen!'",
                "stream": False
            },
            timeout=30
        )
        
        if response.status_code == 200:
            result = response.json()["response"]
            print(f"✅ Model response: {result[:50]}...")
        else:
            print("❌ Model generation failed")
            return False
    except Exception as e:
        print(f"❌ Generation error: {e}")
        return False
    
    print("\n🎉 All checks passed! Ollama is ready.")
    return True

if __name__ == "__main__":
    success = test_ollama_connection()
    sys.exit(0 if success else 1)
