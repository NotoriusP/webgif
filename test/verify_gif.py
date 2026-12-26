"""Decode a GIF with Pillow and print facts as JSON (used by the Node tests)."""
import json
import sys
from PIL import Image

path = sys.argv[1]
with Image.open(path) as im:
    durations = []
    for i in range(getattr(im, "n_frames", 1)):
        im.seek(i)
        durations.append(im.info.get("duration"))
        im.load()
    info = {
        "format": im.format,
        "size": list(im.size),
        "n_frames": getattr(im, "n_frames", 1),
        "is_animated": bool(getattr(im, "is_animated", False)),
        "durations": durations,
        "loop": im.info.get("loop"),
    }
print(json.dumps(info))
