from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "media" / "v2"
OUT_DIR.mkdir(parents=True, exist_ok=True)

RGB_PATH = OUT_DIR / "synthetic_face_rgb.png"
HEIGHT_PATH = OUT_DIR / "synthetic_face_height.png"
DEPTH_PATH = OUT_DIR / "synthetic_face_depth.png"


def main() -> None:
    if not RGB_PATH.exists():
        raise FileNotFoundError(f"Missing {RGB_PATH}")

    img = Image.open(RGB_PATH).convert("RGB").resize((768, 768), Image.Resampling.LANCZOS)
    arr = np.asarray(img, dtype=np.float32) / 255.0
    h, w, _ = arr.shape

    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    nx = (xx / (w - 1)) * 2.0 - 1.0
    ny = (yy / (h - 1)) * 2.0 - 1.0

    # Smooth solid foreground mask from silhouette + filled morphological dilation
    border_samples = np.concatenate([arr[0:16, :, :].reshape(-1, 3), arr[:, 0:16, :].reshape(-1, 3)], axis=0)
    bg_color = np.median(border_samples, axis=0)
    color_dist = np.linalg.norm(arr - bg_color[None, None, :], axis=2)

    raw_fg = Image.fromarray(((color_dist > 0.04).astype(np.uint8) * 255), mode="L")
    solid_fg = raw_fg.filter(ImageFilter.MaxFilter(35)).filter(ImageFilter.MinFilter(27)).filter(ImageFilter.GaussianBlur(8.0))
    fg_mask = np.asarray(solid_fg, dtype=np.float32) / 255.0

    # Smooth anatomical 3D relief heightfield aligned to the 1:1 bust
    head_dome = np.clip(1.0 - ((nx / 0.44) ** 2 + ((ny + 0.14) / 0.62) ** 2), 0.0, 1.0) ** 0.72
    neck_cyl = np.clip(1.0 - ((nx / 0.24) ** 2 + ((ny - 0.52) / 0.36) ** 2), 0.0, 1.0) * 0.48
    shoulders = np.clip(1.0 - ((nx / 0.84) ** 2 + ((ny - 0.84) / 0.34) ** 2), 0.0, 1.0) * 0.44

    nose_ridge = np.exp(-((nx / 0.095) ** 2 + ((ny + 0.08) / 0.20) ** 2)) * 0.36
    nose_tip = np.exp(-((nx / 0.08) ** 2 + ((ny - 0.06) / 0.07) ** 2)) * 0.18
    brow_ridge = np.exp(-((nx / 0.28) ** 2 + ((ny + 0.23) / 0.06) ** 2)) * 0.12
    eye_l = np.exp(-(((nx + 0.16) / 0.085) ** 2 + ((ny + 0.14) / 0.055) ** 2)) * 0.12
    eye_r = np.exp(-(((nx - 0.16) / 0.085) ** 2 + ((ny + 0.14) / 0.055) ** 2)) * 0.12
    cheek_l = np.exp(-(((nx + 0.20) / 0.14) ** 2 + ((ny - 0.02) / 0.13) ** 2)) * 0.12
    cheek_r = np.exp(-(((nx - 0.20) / 0.14) ** 2 + ((ny - 0.02) / 0.13) ** 2)) * 0.12
    mouth_mound = np.exp(-((nx / 0.14) ** 2 + ((ny - 0.16) / 0.065) ** 2)) * 0.10
    chin = np.exp(-((nx / 0.14) ** 2 + ((ny - 0.28) / 0.10) ** 2)) * 0.14

    luma = 0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2]
    relief = (
        np.maximum(head_dome * 0.62, np.maximum(neck_cyl, shoulders))
        + nose_ridge
        + nose_tip
        + brow_ridge
        + cheek_l
        + cheek_r
        + mouth_mound
        + chin
        - eye_l
        - eye_r
    )
    relief = relief * (0.88 + 0.12 * luma) * fg_mask
    relief = np.clip(relief / max(float(relief.max()), 1e-5), 0.0, 1.0)

    height_img = Image.fromarray((relief * 255).astype(np.uint8), mode="L").filter(ImageFilter.GaussianBlur(radius=5.0))
    height_arr = np.asarray(height_img, dtype=np.float32) / 255.0
    height_img.save(HEIGHT_PATH)

    stops = np.array([0.0, 0.28, 0.64, 1.0], dtype=np.float32)
    colors = np.array(
        [
            [10, 23, 114],    # #0A1772 deep royal blue
            [29, 78, 216],    # #1D4ED8 cobalt
            [6, 182, 212],    # #06B6D4 cyan
            [94, 234, 212],   # #5EEAD4 mint glow
        ],
        dtype=np.float32,
    )

    depth_rgb = np.zeros((h, w, 3), dtype=np.uint8)
    for ch in range(3):
        depth_rgb[:, :, ch] = np.clip(np.interp(height_arr, stops, colors[:, ch]), 0, 255).astype(np.uint8)

    Image.fromarray(depth_rgb, mode="RGB").save(DEPTH_PATH)
    print(f"Saved {HEIGHT_PATH} and {DEPTH_PATH}")


if __name__ == "__main__":
    main()
