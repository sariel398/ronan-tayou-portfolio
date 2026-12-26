from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
ACC = ROOT / "docs" / "v2_acceptance"
UPLOADS = Path("/Users/ronan.tayou/.gemini/antigravity/brain/2c7c2dc3-84b3-4ceb-b7b7-0efc4cbceb54/.user_uploaded")

PAIRS = [
    (
        UPLOADS / "media_1798319564222_d5a34ba3.jpg",
        ACC / "live_A_hero.png",
        ACC / "compare_A_hero.png",
        "Maquette Originale A",
        "V2.0 Developpe - Accueil",
    ),
    (
        UPLOADS / "media_1798319557791_43909012.jpg",
        ACC / "live_B_vision.png",
        ACC / "compare_B_vision.png",
        "Maquette Originale B",
        "V2.0 Developpe - Vision Multimodale",
    ),
    (
        UPLOADS / "media_1798319550415_251c6193.jpg",
        ACC / "live_C_esoptron.png",
        ACC / "compare_C_esoptron.png",
        "Maquette Originale C",
        "V2.0 Developpe - Esoptron, Parcours & Contact",
    ),
]


def main() -> None:
    target_w, target_h = 1280, 720
    header_h = 44
    gap = 16

    for mock_path, live_path, out_path, left_lbl, right_lbl in PAIRS:
        left_img = Image.open(mock_path).convert("RGB").resize((target_w, target_h), Image.Resampling.LANCZOS)
        right_img = Image.open(live_path).convert("RGB").resize((target_w, target_h), Image.Resampling.LANCZOS)

        canvas = Image.new("RGB", (target_w * 2 + gap, target_h + header_h), (247, 248, 252))
        draw = ImageDraw.Draw(canvas)
        draw.rectangle([0, 0, target_w * 2 + gap, header_h], fill=(8, 15, 45))
        draw.text((24, 14), left_lbl, fill=(255, 255, 255))
        draw.text((target_w + gap + 24, 14), right_lbl, fill=(94, 234, 212))

        canvas.paste(left_img, (0, header_h))
        canvas.paste(right_img, (target_w + gap, header_h))
        canvas.save(out_path)
        print(f"Saved {out_path}")


if __name__ == "__main__":
    main()
