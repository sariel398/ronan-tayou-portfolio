from pathlib import Path
import json
import numpy as np
from PIL import Image

KEY_DIR = Path(__file__).resolve().parent.parent / "docs" / "v2_reconstruction" / "keyframes"

# Bounding boxes in 1672x941 viewport
REGIONS = {
    "R_letter": (830, 80, 1140, 340),
    "T_letter": (1140, 110, 1460, 370),
    "ribbons_outer": (740, 320, 1580, 430),
    "background_terrain": (120, 740, 1550, 930),
}


def pct_changed(im1: np.ndarray, im2: np.ndarray, box: tuple[int, int, int, int]) -> float:
    x0, y0, x1, y1 = box
    a = im1[y0:y1, x0:x1].astype(np.int16)
    b = im2[y0:y1, x0:x1].astype(np.int16)
    diff = np.abs(a - b).max(axis=2)
    return round(float((diff > 3).mean() * 100.0), 2)


def main() -> None:
    names = ["t_00_0s.png", "t_00_5s.png", "t_01_0s.png", "t_02_0s.png", "t_05_0s.png", "t_10_0s.png", "t_20_0s.png", "t_30_0s.png"]
    imgs = [np.asarray(Image.open(KEY_DIR / n).convert("RGB")) for n in names]

    transitions = {}
    for i in range(len(names) - 1):
        label = f"{names[i]} -> {names[i+1]}"
        transitions[label] = {r: pct_changed(imgs[i], imgs[i + 1], box) for r, box in REGIONS.items()}

    p0 = np.asarray(Image.open(KEY_DIR / "paused_0.png").convert("RGB"))
    p2 = np.asarray(Image.open(KEY_DIR / "paused_2s.png").convert("RGB"))
    paused_diff = {r: pct_changed(p0, p2, box) for r, box in REGIONS.items()}

    print(json.dumps({"transitions_pct_pixels_changed": transitions, "paused_2s_diff": paused_diff}, indent=2))


if __name__ == "__main__":
    main()
