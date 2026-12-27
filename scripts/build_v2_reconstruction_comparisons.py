from pathlib import Path
import json
import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
REC = ROOT / "docs" / "v2_reconstruction"
CIBLES = Path("/Users/ronan.tayou/.gemini/antigravity/brain/2c7c2dc3-84b3-4ceb-b7b7-0efc4cbceb54/scratch/portfolio_v2_refs/Cibles")

PAIRS = [
    (CIBLES / "A-Accueil.png", REC / "live_A.png", REC / "compare_A.png", REC / "overlay_A.png", "Cible A-Accueil.png", "Reconstruction V2.0 - Accueil"),
    (CIBLES / "B-Vision.png", REC / "live_B.png", REC / "compare_B.png", REC / "overlay_B.png", "Cible B-Vision.png", "Reconstruction V2.0 - Vision"),
    (CIBLES / "C-Esoptron.png", REC / "live_C.png", REC / "compare_C.png", REC / "overlay_C.png", "Cible C-Esoptron.png", "Reconstruction V2.0 - Esoptron"),
]


def main() -> None:
    target_w, target_h = 1672, 941
    header_h = 40
    gap = 16

    for mock_path, live_path, cmp_path, ovl_path, left_lbl, right_lbl in PAIRS:
        left_img = Image.open(mock_path).convert("RGB").resize((target_w, target_h), Image.Resampling.LANCZOS)
        right_img = Image.open(live_path).convert("RGB").resize((target_w, target_h), Image.Resampling.LANCZOS)

        canvas = Image.new("RGB", (target_w * 2 + gap, target_h + header_h), (247, 248, 252))
        draw = ImageDraw.Draw(canvas)
        draw.rectangle([0, 0, target_w * 2 + gap, header_h], fill=(8, 15, 45))
        draw.text((24, 13), left_lbl, fill=(255, 255, 255))
        draw.text((target_w + gap + 24, 13), right_lbl, fill=(94, 234, 212))
        canvas.paste(left_img, (0, header_h))
        canvas.paste(right_img, (target_w + gap, header_h))
        canvas.save(cmp_path, optimize=True)

        overlay = Image.blend(left_img, right_img, alpha=0.5)
        overlay.save(ovl_path, optimize=True)
        print(f"Saved {cmp_path.name} and {ovl_path.name}")

    # Verify paused_check_0 -> paused_check_2 diff
    p0 = np.asarray(Image.open(REC / "paused_check_0.png").convert("RGB")).astype(np.int16)
    p2 = np.asarray(Image.open(REC / "paused_check_2.png").convert("RGB")).astype(np.int16)
    pct = round(float((np.abs(p0 - p2).max(axis=2) > 3).mean() * 100.0), 3)
    print(json.dumps({"paused_full_frame_diff_pct": pct}))


if __name__ == "__main__":
    main()
