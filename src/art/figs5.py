# Figures from the pages that were missing: cut from the page scans and packed onto one sheet per group
# (assets/master/fig/bk_<group>.webp), because the artifact that hosts the game holds a limited number of files.
# Writes src/master/book_data3.js: BOOK entries with `at` (where the figure sits on its sheet).
#   python3 src/art/figs5.py <folder with pNNN.jpg pages> <repo root>
import sys, json, os
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figs5_spec import FIGS

PAGES, ROOT = sys.argv[1], sys.argv[2]
SHEET_W, MAX_FW, GAP = 2048, 1000, 8      # sheet width; a figure is at most this wide on the sheet
groups = {}
for f in FIGS:
    groups.setdefault(f["g"], []).append(f)
book = {}
for g, figs in groups.items():
    crops = []
    for f in figs:
        im = Image.open(f"{PAGES}/p{f['p']:03d}.jpg").convert("RGB").crop(f["box"])
        s = min(1.0, MAX_FW / im.width)
        if s < 1: im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
        crops.append((f, im))
    # shelf packing, tallest first
    order = sorted(crops, key=lambda c: -c[1].height)
    x = y = shelf = 0; place = {}
    for f, im in order:
        if x + im.width > SHEET_W: x, y, shelf = 0, y + shelf + GAP, 0
        place[f["id"]] = (x, y); x += im.width + GAP; shelf = max(shelf, im.height)
    H = y + shelf
    sheet = Image.new("RGB", (SHEET_W, H), (255, 255, 255))
    for f, im in crops:
        sheet.paste(im, place[f["id"]])
    name = f"bk_{g}"
    sheet.save(f"{ROOT}/assets/master/fig/{name}.webp", quality=82, method=6)
    for f, im in crops:
        px, py = place[f["id"]]
        book[f["id"]] = {"p": f["p"], "n": f["n"], "t": f["t"], "s": f["s"], "cap": f["cap"],
                         "at": {"f": name, "x": px, "y": py, "w": im.width, "h": im.height, "W": SHEET_W, "H": H}}
    print(name, SHEET_W, "x", H, len(figs), "figures", os.path.getsize(f"{ROOT}/assets/master/fig/{name}.webp") // 1024, "KB")
with open(f"{ROOT}/src/master/book_data3.js", "w", encoding="utf-8") as out:
    out.write("  // Figures from the pages that were missing; each sits on a sheet (at: file, place and size on it).\n")
    out.write("  Object.assign(BOOK, {\n")
    for k, v in book.items():
        out.write(f"    {k}: {json.dumps(v, ensure_ascii=False)},\n")
    out.write("  });\n")
