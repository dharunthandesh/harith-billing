import os
import subprocess

artifact_dir = r"C:\Users\dasha\.gemini\antigravity\brain\248baa6d-91ce-4f8d-bd48-c56c87fe712b"
chrome_exe = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
screenshot_quote_path = os.path.join(artifact_dir, "screenshot_quotation_template_rendered.png")

cmd = f'"{chrome_exe}" --headless --disable-gpu --virtual-time-budget=3000 --screenshot="{screenshot_quote_path}" --window-size=1100,1850 "http://localhost:8000/test_quote_render.html"'
subprocess.run(cmd, shell=True)

if os.path.exists(screenshot_quote_path):
    print(f"✓ Screenshot of quotation bill saved: {screenshot_quote_path} ({os.path.getsize(screenshot_quote_path)} bytes)")
