"""Prepare two local commits on the dedicated ota branch. Never push."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess

from packaging.version import Version

REPO = "BrainDeLook/tx-ultimate-esphome"
CHANNEL = "t5-1c-86-v2"
RAW = f"https://raw.githubusercontent.com/{REPO}"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("worktree", type=Path)
    parser.add_argument("image", type=Path)
    args = parser.parse_args()
    root = args.worktree.resolve()

    def git(*args):
        return subprocess.check_output(["git", *args], cwd=root, text=True).strip()

    if git("branch", "--show-current") != "ota" or git("status", "--porcelain"):
        parser.error("Use a clean ota worktree")
    folder = root / CHANNEL
    manifest = folder / "manifest.json"
    config = (Path(__file__).resolve().parents[1] / "firmware/tx-ultimate.yaml").read_text(encoding="utf-8")
    version = re.search(r"^    version: (\S+)$", config, re.M)[1]
    if manifest.exists() and Version(version) <= Version(json.loads(manifest.read_text("utf-8"))["version"]):
        parser.error("The channel already contains this or a newer release")
    image = args.image.read_bytes()
    markers = [b"TX17KEYS", b"TX17PCM2", version.encode()+b"\0", f"{RAW}/ota/{CHANNEL}/manifest.json".encode()]
    if (not args.image.name.endswith(".ota.bin") or not 1024 < len(image) <= 0x340000
            or image[0] != 0xe9 or image[3] >> 4 != 3 or image[12:14] != b"\0\0"
            or image[32:36] != bytes.fromhex("3254cdab") or image[23] != 1
            or hashlib.sha256(image[:-32]).digest() != image[-32:]
            or not all(marker in image for marker in markers)):
        parser.error("Expected a matching ESP32 8 MB TX Ultimate OTA application")
    folder.mkdir(exist_ok=True)
    name = "firmware.ota.bin"
    (folder / name).write_bytes(image)
    git("add", "-f", f"{CHANNEL}/{name}")
    git("commit", "-m", f"Stage {CHANNEL} firmware v{version}")
    commit = git("rev-parse", "HEAD")
    if git("rev-parse", f"HEAD:{CHANNEL}/{name}") != git("hash-object", "--no-filters", f"{CHANNEL}/{name}"):
        parser.error("Git filters changed the image")
    ota = {
        "path": f"{RAW}/{commit}/{CHANNEL}/{name}",
        "md5": hashlib.md5(image).hexdigest(),
        "summary": f"TX Ultimate T5-1C-86, 8 MB, v2 · {version}",
        "release_url": f"https://github.com/{REPO}/releases/tag/v{version}",
    }
    data = {"name": "TX Ultimate T5-1C-86", "version": version,
            "builds": [{"chipFamily": "ESP32", "ota": ota}]}
    manifest.write_text(json.dumps(data, indent=2, ensure_ascii=False)+"\n", encoding="utf-8")
    git("add", f"{CHANNEL}/manifest.json")
    git("commit", "-m", f"Offer v{version} to {CHANNEL}")
    print(ota["path"], hashlib.sha256(image).hexdigest())


if __name__ == "__main__":
    main()
