import os
import sys
import platform
import shutil
import subprocess

def print_step(step):
    print(f"\n========================================")
    print(f"   🛡️  ANSON DEPLOYMENT SHIELD: {step}")
    print(f"========================================\n")

def clean_dist():
    print_step("Cleaning Distribution Folder")
    dist_path = os.path.join(os.getcwd(), "dist")
    if os.path.exists(dist_path):
        try:
            shutil.rmtree(dist_path)
            print(f"✅ Removed: {dist_path}")
        except Exception as e:
            print(f"⚠️  Warning: Could not clean dist folder: {e}")
    else:
        print("ℹ️  No dist folder found. Skipping clean.")

def check_env():
    print_step("Environment Check")
    # Check node
    try:
        node_v = subprocess.check_output(["node", "-v"]).decode('utf-8').strip()
        print(f"✅ Node.js: {node_v}")
    except:
        print("❌ Error: Node.js not found in PATH")
        sys.exit(1)
        
    # Check current system
    system = platform.system()
    print(f"✅ Detected OS: {system}")
    return system

def build_app(system):
    print_step("Starting Build Sequence")
    
    cmd = []
    if system == "Windows":
        print("🚀 Target: Windows (x64 NSIS)")
        cmd = ["npm", "run", "build:win"]
    elif system == "Darwin": # macOS
        print("🍎 Target: macOS (Universal DMG)")
        cmd = ["npm", "run", "build:mac"]
    else: # Linux
        print("🐧 Target: Linux (AppImage)")
        cmd = ["npm", "run", "dist"]

    try:
        # Use shell=True for Windows to resolve npm correctly
        is_shell = True if system == "Windows" else False
        process = subprocess.run(cmd, shell=is_shell, check=True)
        print("\n✅ BUILD SUCCESSFUL")
    except subprocess.CalledProcessError:
        print("\n❌ BUILD FAILED")
        sys.exit(1)

def main():
    print("Anson AI Writer - Build System v1.0")
    system = check_env()
    clean_dist()
    build_app(system)
    print_step("Deployment Shield: Standby")

if __name__ == "__main__":
    main()