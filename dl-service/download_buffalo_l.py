import os
import sys
import requests
import zipfile

models_dir = os.path.expanduser(r"~\.insightface\models")
os.makedirs(models_dir, exist_ok=True)
zip_path = os.path.join(models_dir, "buffalo_l.zip")
extract_dir = os.path.join(models_dir, "buffalo_l")

url = "https://github.com/deepinsight/insightface/releases/download/v0.7/buffalo_l.zip"

print(f"Target zip: {zip_path}")
cur_size = os.path.getsize(zip_path) if os.path.exists(zip_path) else 0
print(f"Current size: {cur_size} bytes")

headers = {}
mode = "wb"
if cur_size > 0:
    headers["Range"] = f"bytes={cur_size}-"
    mode = "ab"

response = requests.get(url, headers=headers, stream=True, timeout=30)
print(f"HTTP Status: {response.status_code}")

if response.status_code == 206:
    print(f"Resuming download from byte {cur_size}...")
    with open(zip_path, "ab") as f:
        for chunk in response.iter_content(chunk_size=1024 * 1024):
            if chunk:
                f.write(chunk)
                print(".", end="", flush=True)
elif response.status_code == 200:
    print("Server does not support partial content. Restarting download...")
    with open(zip_path, "wb") as f:
        for chunk in response.iter_content(chunk_size=1024 * 1024):
            if chunk:
                f.write(chunk)
                print(".", end="", flush=True)
elif response.status_code == 416:
    print("Range not satisfiable (already fully downloaded).")
else:
    print(f"Unexpected status: {response.status_code}")

final_size = os.path.getsize(zip_path)
print(f"\nFinal zip size: {final_size} bytes")

# Test zip extraction
try:
    print("Extracting buffalo_l.zip...")
    os.makedirs(extract_dir, exist_ok=True)
    with zipfile.ZipFile(zip_path, 'r') as zip_ref:
        zip_ref.extractall(extract_dir)
    print("Extracted files successfully:")
    for f in os.listdir(extract_dir):
        fp = os.path.join(extract_dir, f)
        print(f"  - {f} ({os.path.getsize(fp):,} bytes)")
except Exception as e:
    print(f"Extraction error: {e}")
