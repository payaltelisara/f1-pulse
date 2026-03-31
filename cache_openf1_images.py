#!/usr/bin/env python3

import json
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Optional

API_BASE = "https://api.openf1.org/v1"
ROOT = Path(__file__).resolve().parent
DATA_DIR = ROOT / "data"
DRIVER_DIR = DATA_DIR / "images" / "drivers"
MEETING_DIR = DATA_DIR / "images" / "meetings"
MANIFEST_PATH = DATA_DIR / "image-cache.json"
MANIFEST_JS_PATH = DATA_DIR / "image-cache.js"


def slugify(value: str) -> str:
    value = value.lower().strip()
    value = re.sub(r"[^a-z0-9]+", "-", value)
    return value.strip("-") or "item"


def fetch_json(path: str):
    with urllib.request.urlopen(f"{API_BASE}{path}") as response:
      return json.loads(response.read().decode("utf-8"))


def normalize_driver_image_url(url: str) -> str:
    marker = "/content/dam/"
    if marker in url:
        suffix = url.split(marker, 1)[1]
        suffix = suffix.split(".transform/", 1)[0]
        return f"https://media.formula1.com/content/dam/{suffix}"
    return url


def download(url: str, destination: Path) -> Optional[str]:
    if not url:
        return None

    destination.parent.mkdir(parents=True, exist_ok=True)
    try:
        with urllib.request.urlopen(url) as response:
            destination.write_bytes(response.read())
        return str(destination.relative_to(ROOT)).replace("\\", "/")
    except urllib.error.URLError as error:
        print(f"Failed to download {url}: {error}", file=sys.stderr)
        return None


def main() -> int:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    DRIVER_DIR.mkdir(parents=True, exist_ok=True)
    MEETING_DIR.mkdir(parents=True, exist_ok=True)

    latest_sessions = fetch_json("/sessions?session_key=latest")
    if not latest_sessions:
        print("No latest session returned from OpenF1.", file=sys.stderr)
        return 1

    session = latest_sessions[0]
    meeting_key = session["meeting_key"]
    session_key = session["session_key"]

    meetings = fetch_json(f"/meetings?meeting_key={meeting_key}")
    drivers = fetch_json(f"/drivers?session_key={session_key}")
    if not meetings:
        print("No meeting returned from OpenF1.", file=sys.stderr)
        return 1

    meeting = meetings[0]
    manifest = {
        "generated_at": session.get("date_end") or session.get("date_start"),
        "source": API_BASE,
        "meeting_assets": {},
        "driver_assets": {}
    }

    meeting_slug = slugify(meeting.get("meeting_name", str(meeting_key)))
    circuit_ext = Path(urllib.parse.urlparse(meeting.get("circuit_image", "")).path).suffix or ".png"
    flag_ext = Path(urllib.parse.urlparse(meeting.get("country_flag", "")).path).suffix or ".png"
    circuit_path = MEETING_DIR / f"{meeting_key}-{meeting_slug}-circuit{circuit_ext}"
    flag_path = MEETING_DIR / f"{meeting_key}-{meeting_slug}-flag{flag_ext}"

    manifest["meeting_assets"][str(meeting_key)] = {
        "circuit_image": download(meeting.get("circuit_image", ""), circuit_path),
        "country_flag": download(meeting.get("country_flag", ""), flag_path)
    }

    for driver in drivers:
        number = str(driver["driver_number"])
        full_name = driver.get("full_name", number).replace(" ", "-")
        image_ext = Path(urllib.parse.urlparse(driver.get("headshot_url", "")).path).suffix or ".png"
        destination = DRIVER_DIR / f"{number}-{slugify(full_name)}{image_ext}"
        local_path = download(normalize_driver_image_url(driver.get("headshot_url", "")), destination)
        manifest["driver_assets"][number] = {
            "full_name": driver.get("full_name"),
            "team_name": driver.get("team_name"),
            "headshot_url": local_path
        }

    MANIFEST_PATH.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    MANIFEST_JS_PATH.write_text(
        "window.__IMAGE_CACHE__ = " + json.dumps(manifest, indent=2) + ";\n",
        encoding="utf-8"
    )
    print(f"Wrote {MANIFEST_PATH}")
    print(f"Wrote {MANIFEST_JS_PATH}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
