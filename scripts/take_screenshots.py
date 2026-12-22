import os
import subprocess

artifact_dir = r"C:\Users\dasha\.gemini\antigravity\brain\248baa6d-91ce-4f8d-bd48-c56c87fe712b"
screenshot_path = os.path.join(artifact_dir, "screenshot_catalog.png")
chrome_exe = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

cmd = f'"{chrome_exe}" --headless --disable-gpu --screenshot="{screenshot_path}" --window-size=1400,1200 "http://localhost:8000"'
res = subprocess.run(cmd, shell=True)
if os.path.exists(screenshot_path):
    print(f"✓ Screenshot saved: {screenshot_path} ({os.path.getsize(screenshot_path)} bytes)")
else:
    print("Screenshot failed.")
