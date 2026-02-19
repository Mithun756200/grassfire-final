#!/usr/bin/env python3
"""
AI Bridge for Ollama Qwen 2.5 Integration
Connects local Ollama model to Playwright testing framework
"""

import json
import os
import re
import subprocess
from datetime import datetime
from pathlib import Path
import requests

class OllamaTestingBridge:
    def __init__(self, model="hf.co/bartowski/Qwen2.5-14B-Instruct-GGUF:Q3_K_L", ollama_url="http://localhost:11434"):
        self.model = model
        self.ollama_url = ollama_url
        self.project_root = Path(__file__).parent
        self.tests_dir = self.project_root / "tests"
        self.artifacts_dir = self.project_root / "artifacts"
        
    def call_ollama(self, prompt, system_prompt=""):
        """Call Ollama API"""
        response = requests.post(
            f"{self.ollama_url}/api/generate",
            json={
                "model": self.model,
                "prompt": prompt,
                "system": system_prompt,
                "stream": False
            }
        )
        return response.json()["response"]
    
    def plan_and_generate_tests(self, app_description):
        """AI decides test cases and generates all tests"""
        print("🤖 AI analyzing application...\n")
        
        # Step 1: AI creates test plan
        system_prompt = """You are a QA expert. Analyze the application and create a comprehensive test plan.
Return ONLY a JSON array of test cases with format:
[{"id": "TEST_001", "name": "Test Name", "description": "What to test"}]"""
        
        prompt = f"""Application Description:
{app_description}

Create a complete test plan covering:
- Happy paths
- Edge cases
- Validation
- Error handling

Return JSON array of test cases:"""
        
        response = self.call_ollama(prompt, system_prompt)
        
        # Extract JSON
        json_match = re.search(r'\[.*\]', response, re.DOTALL)
        if not json_match:
            print("❌ Could not parse test plan")
            return
        
        try:
            test_plan = json.loads(json_match.group(0))
        except:
            print("❌ Invalid JSON in test plan")
            return
        
        print(f"📋 Test Plan Created: {len(test_plan)} test cases\n")
        for tc in test_plan:
            print(f"  • {tc['id']}: {tc['name']}")
        
        # Step 2: Generate each test
        print("\n🔨 Generating tests...\n")
        template = (self.tests_dir / "TEMPLATE.test.ts").read_text()
        
        for tc in test_plan:
            print(f"  Generating {tc['id']}...")
            
            system_prompt = """Generate Playwright test using exact template structure.
Rules:
1. Use ONLY wrappedNavigate, wrappedClick, wrappedFill, wrappedAssertText, wrappedWaitFor
2. Keep selectors as simple strings
3. Include metadata markers
4. Return ONLY test code"""
            
            prompt = f"""Test Case:
ID: {tc['id']}
Name: {tc['name']}
Description: {tc['description']}

Application: {app_description}

Template:
{template}

Generate complete test:"""
            
            test_code = self.call_ollama(prompt, system_prompt)
            
            # Extract code
            if "```" in test_code:
                match = re.search(r"```(?:typescript|ts)?\n(.*?)\n```", test_code, re.DOTALL)
                if match:
                    test_code = match.group(1)
            
            # Save test
            filename = f"{tc['id'].lower()}.test.ts"
            filepath = self.tests_dir / filename
            filepath.write_text(test_code)
            print(f"    ✅ {filename}")
        
        print(f"\n✅ Generated {len(test_plan)} tests")
        return test_plan
    
    def run_tests(self):
        """Execute Playwright tests"""
        print("🚀 Running tests...")
        
        # Use npm.cmd on Windows
        npm_cmd = "npm.cmd" if os.name == "nt" else "npm"
        
        result = subprocess.run(
            [npm_cmd, "test"],
            cwd=self.project_root,
            capture_output=True,
            text=True,
            shell=True
        )
        print(result.stdout)
        return result.returncode == 0
    
    def get_latest_artifact(self):
        """Get most recent artifact"""
        artifacts = list(self.artifacts_dir.glob("*.json"))
        if not artifacts:
            return None
        latest = max(artifacts, key=lambda p: p.stat().st_mtime)
        return json.loads(latest.read_text())
    
    def analyze_failure(self, artifact):
        """Analyze failure using Ollama"""
        if artifact["status"] != "failed" or not artifact["failures"]:
            return None
        
        failure = artifact["failures"][0]
        failed_step = failure["failed_step"]
        
        system_prompt = """You are a test debugging expert. Analyze test failures and provide fixes.
Return ONLY the corrected selector or action, nothing else."""
        
        prompt = f"""Test failed with this error:
Error: {failed_step.get('error', 'Unknown error')}
Selector: {failed_step.get('selector', 'N/A')}
Action: {failed_step['action']}
Description: {failed_step['description']}

DOM snapshot available at: {failure.get('dom_snapshot_path', 'N/A')}

What is the likely fix? Provide ONLY the corrected selector (e.g., '#new-selector'):"""
        
        fix = self.call_ollama(prompt, system_prompt).strip()
        return fix
    
    def modify_test(self, test_file, old_selector, new_selector):
        """Modify test file with corrected selector"""
        content = Path(test_file).read_text()
        
        # Update selector
        content = content.replace(f"'{old_selector}'", f"'{new_selector}'")
        content = content.replace(f'"{old_selector}"', f'"{new_selector}"')
        
        # Update metadata timestamp
        content = re.sub(
            r'// Modified At: .*',
            f'// Modified At: {datetime.now().isoformat()}',
            content
        )
        
        Path(test_file).write_text(content)
        print(f"✅ Test modified: {test_file}")
    
    def test_and_report(self):
        """Test application and report all issues"""
        print("🧪 Testing application...\n")
        
        success = self.run_tests()
        
        if success:
            print("\n✅ All tests passed! No issues found.")
            return
        
        # Collect all artifacts
        artifacts = list(self.artifacts_dir.glob("*.json"))
        failed_artifacts = []
        
        for artifact_file in artifacts:
            artifact = json.loads(artifact_file.read_text())
            if artifact["status"] == "failed":
                failed_artifacts.append(artifact)
        
        if not failed_artifacts:
            print("\n⚠️ Tests failed but no artifacts found")
            return
        
        # Generate comprehensive report
        print("\n" + "="*60)
        print("📋 TEST REPORT - ISSUES FOUND")
        print("="*60 + "\n")
        
        for i, artifact in enumerate(failed_artifacts, 1):
            print(f"\n🔴 Issue #{i}: {artifact['test_name']}")
            print("-" * 60)
            
            if artifact["failures"]:
                failure = artifact["failures"][0]
                failed_step = failure["failed_step"]
                
                print(f"Step: {failed_step['description']}")
                print(f"Action: {failed_step['action']}")
                if failed_step.get('selector'):
                    print(f"Selector: {failed_step['selector']}")
                print(f"Error: {failed_step.get('error', 'Unknown error')}")
                print(f"\nEvidence:")
                print(f"  Screenshot: {failed_step.get('screenshot_path', 'N/A')}")
                print(f"  DOM Snapshot: {failed_step.get('dom_snapshot_path', 'N/A')}")
                
                # Get AI analysis
                print(f"\n🤖 AI Analysis:")
                analysis = self.get_ai_analysis(artifact)
                print(f"  {analysis}")
        
        print("\n" + "="*60)
        print(f"Total Issues: {len(failed_artifacts)}")
        print("="*60 + "\n")
    
    def get_ai_analysis(self, artifact):
        """Get AI analysis of the issue"""
        if not artifact["failures"]:
            return "No failure details available"
        
        failure = artifact["failures"][0]
        failed_step = failure["failed_step"]
        
        system_prompt = """You are a QA expert. Analyze test failures and explain the root cause and suggested fix in 1-2 sentences."""
        
        prompt = f"""Test failed:
Error: {failed_step.get('error', 'Unknown')}
Selector: {failed_step.get('selector', 'N/A')}
Action: {failed_step['action']}

What's the issue and how to fix it? Be concise:"""
        
        try:
            return self.call_ollama(prompt, system_prompt).strip()
        except:
            return "Could not analyze"

def main():
    """Main CLI interface"""
    import sys
    
    bridge = OllamaTestingBridge()
    
    if len(sys.argv) < 2:
        print("Usage:")
        print("  python ai_bridge.py test-app 'Application description'")
        print("  python ai_bridge.py analyze-failures")
        return
    
    command = sys.argv[1]
    
    if command == "test-app":
        if len(sys.argv) < 3:
            print("Error: Provide application description")
            print("Example: python ai_bridge.py test-app 'E-commerce site with login, product search, cart, and checkout'")
            return
        
        app_description = sys.argv[2]
        
        # Step 1: AI plans and generates all tests
        bridge.plan_and_generate_tests(app_description)
        
        # Step 2: Run all tests
        print("\n" + "="*60)
        bridge.test_and_report()
    
    elif command == "analyze-failures":
        bridge.test_and_report()
    
    else:
        print(f"Unknown command: {command}")

if __name__ == "__main__":
    main()
