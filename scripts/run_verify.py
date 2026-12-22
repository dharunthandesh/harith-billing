import subprocess
import os
import tempfile

artifact_dir = r"C:\Users\dasha\.gemini\antigravity\brain\248baa6d-91ce-4f8d-bd48-c56c87fe712b"
chrome_exe = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
screenshot_path = os.path.join(artifact_dir, "screenshot_verify_suite.png")
temp_dir = tempfile.mkdtemp()

cmd = [
    chrome_exe,
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    f"--user-data-dir={temp_dir}",
    f"--screenshot={screenshot_path}",
    "--window-size=1050,1100",
    "http://localhost:8000/test_verify_suite.html"
]

print("Running command:", " ".join(cmd))
try:
    res = subprocess.run(cmd, capture_output=True, text=True, timeout=12)
    print("Exit code:", res.returncode)
    print("STDOUT:", res.stdout)
    print("STDERR:", res.stderr)
except subprocess.TimeoutExpired:
    print("Timeout expired!")

print("File exists:", os.path.exists(screenshot_path))
if os.path.exists(screenshot_path):
    print("Screenshot size:", os.path.getsize(screenshot_path), "bytes")
