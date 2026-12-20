import sys
import re
from fontTools.ttLib import TTFont
import base64
from tempfile import TemporaryDirectory
from xml.sax.saxutils import escape
from pathlib import Path
from PIL import Image, ImageFont
from pptx import Presentation
from pptx.util import Pt
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN, MSO_AUTO_SIZE
from pptx.dml.color import RGBColor
import json, os, subprocess, shutil

os.chdir(Path(__file__).resolve().parent)
cycle = "--cycle" in sys.argv
boards = json.loads(Path("cycle.json" if cycle else "accounting.json").read_text(encoding="utf8"))
out = Path("../../docs/prep-visuals/hybrid")
if cycle:
    out = out.parent
batch = "--batch" in sys.argv
if batch:
    source = Path(sys.argv[sys.argv.index("--batch") + 1])
    boards = json.loads(source.read_text(encoding="utf8"))
    out = out.parent / "drafts" / source.stem
    ids = [b["topicId"] for b in boards]
    if len(set(ids)) != len(ids) or not all(re.fullmatch(r"[a-zA-Z0-9_-]+", i) for i in ids):
        raise ValueError("Expected one safe, unique topic ID per board")
out.mkdir(parents=True, exist_ok=True)
work = TemporaryDirectory()
tmp = Path(work.name)
fonts = {}
for f, w in [("poppins", 400), ("poppins", 700), ("kalam", 700)]:
    t = TTFont(f"node_modules/@fontsource/{f}/files/{f}-latin-{w}-normal.woff")
    t.flavor = None
    fonts[f.lower(), w] = tmp / f"{f}{w}.ttf"
    t.save(fonts[f.lower(), w])
logo = base64.b64encode(
    next(Path("../../brand/logo/png").glob("*horizontal-transparent*")).read_bytes()
).decode()
fallback = Path("node_modules/dejavu-fonts-ttf/ttf/DejaVuSans.ttf")
prs = Presentation()
prs.slide_width = Pt(960)
prs.slide_height = Pt(540)
pages = []
for idx, board in enumerate(boards, 1):
    key = board["topicId"] if batch else f"financial-accounting-{idx:03}-{board['slug']}"
    labels = []
    banner = board["banner"]
    ex = board["example"]
    n = "#102a40"
    g = "#08766d"
    m = "#c5f5e8"
    white = "#ffffff"
    gold = "#ffe6a9"
    s = """<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1600" height="900"><defs><pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.4" fill="#dbe4eb"/></pattern></defs>"""

    def box(x, y, w, h, b, r=0, l="none"):
        global s
        s += f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{b}" stroke="{l}" stroke-width="3"/>'

    def txt(x, y, v, z=26, b=n, f="Poppins", w=700, limit=None):
        global s
        limit = (
            limit
            or {
                94: 830,
                78: 350,
                195: 1010,
                260: 1020,
                322: 1020,
                472: 40,
                493: 330,
                571: 295,
                611: 402,
                563: 68,
                767: 540,
                815: 550,
                774: 670,
                817: 670,
            }[y]
        )
        while True:
            font = ImageFont.truetype(str(fonts[f.lower(), w]), z)
            width = sum(font.getlength(ch) if ch not in "₹→−" else z * 0.85 for ch in v)
            if width <= limit:
                break
            z -= 1
            if z < 18:
                raise ValueError("Shorten: " + v)
        labels.append((x, y, v, z, b, f, w, limit))
        s += f'<text x="{x}" y="{y}" text-anchor="middle" font-family="{f}, DejaVu Sans" font-weight="{w}" font-size="{z}" fill="{b}">{escape(v)}</text>'

    def path(d, b=n, fill="none", w=4):
        global s
        s += f'<path d="{d}" stroke="{b}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" fill="{fill}"/>'

    def icon(x, y, name, size=70, col=n):
        global s
        v = Path("node_modules/lucide-static/icons/" + name + ".svg").read_text()
        s += (
            f'<g transform="translate({x-size/2} {y-size/2}) scale({size/24})" fill="none" stroke="{col}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">'
            + v.split("<svg")[1].split(">", 1)[1].split("</svg>")[0]
            + "</g>"
        )

    box(0, 0, 1600, 900, white)
    box(0, 0, 1600, 900, "url(#dots)")
    s += f'<image x="48" y="32" width="216" height="74" xlink:href="data:image/png;base64,{logo}"/>'
    txt(800, 94, board["title"], 68)
    txt(1400, 78, board.get("subject", "FINANCIAL ACCOUNTING"), 21, g)
    path("M535 115 Q805 105 1060 115", g, w=5)
    layout = board["layout"]
    if layout != "sketch":
        path(
            "M72 149 H1528 Q1550 149 1550 175 V329 Q1550 352 1528 352 H814 L780 385 L781 352 H72 Q49 352 49 329 V175 Q49 149 72 149Z",
            n,
            n,
        )
        icon(197, 244, board["icons"][0], 135, m)
        icon(1400, 243, board["icons"][1], 135, gold)
        txt(800, 195, banner[0], 26, m, w=400)
        txt(800, 260, banner[1], 48, white)
        txt(800, 322, banner[2], 42, gold)
    if layout == "cards":
        for i, (h, v, d, p) in enumerate(board["cards"]):
            x = 60 + 520 * i
            mid = x + 220
            s += f'<g transform="rotate({[-1,0,1][i]} {mid} 540)">'
            path(
                f"M{x} 419 q220 5 440 0 l-3 242 q-220 -5 -440 0 Z",
                n,
                [m, gold, "#ffdfd4"][i],
                3,
            )
            box(mid - 59, 406, 118, 25, g, 2)
            box(x + 17, 440, 45, 45, g, 23)
            txt(x + 40, 472, str(i + 1), 26, white)
            txt(mid, 493, h, 38, n, "Kalam")
            icon(x + 73, 553, p, 69)
            txt(mid + 43, 571, v, 43)
            txt(mid, 611, d, 23, g)
            txt(mid, 644, board["definitions"][i], 21, n, w=400, limit=405)
            s += "</g>"
        for x, v in zip([540, 1060], board["operators"]):
            txt(x, 563, v, 54, g)
    elif layout in ("journal", "ledger", "trial"):
        box(50, 398, 955, 288, white, 14, n)
        if layout == "ledger":
            box(51, 400, 475, 58, m, 10)
            box(529, 400, 474, 58, gold, 10)
            path("M50 458 H1005 M527 400 V686 M50 610 H1005 M50 675 H1005", n, w=3)
            for side, entries in enumerate(board["rows"]):
                x = 50 + side * 478
                txt(x + 236, 440, board["headers"][side], 31, limit=430)
                for row, (label, amount) in enumerate(entries):
                    txt(x + 125, 515 + 65 * row, label, 26, w=400, limit=232)
                    txt(x + 360, 515 + 65 * row, amount, 29, limit=215)
                txt(x + 125, 654, "Total", 26, g, limit=210)
                txt(x + 360, 654, board["total"], 29, g, limit=213)
        else:
            rows = [board["headers"], *board["rows"]]
            height = 288 / len(rows)
            for r, row in enumerate(rows):
                y = 398 + r * height
                total = layout == "trial" and r == len(rows) - 1
                if r == 0 or total:
                    box(52, y + 2, 951, height - 4, m if total else n, 9)
                elif r % 2:
                    box(52, y + 1, 951, height - 2, "#f0f6f8")
                for x, v in zip([248, 573, 859], row):
                    if v:
                        txt(
                            x,
                            y + height / 2 + 10,
                            v,
                            30 if layout == "journal" else 26,
                            white if r == 0 else g if total else n,
                            limit=358 if x == 248 else 252,
                        )
            path("M430 399 V685 M714 399 V685", "#93b6b3", w=2)
        for i, (symbol, title, *lines) in enumerate(board["notes"]):
            y = 400 + 150 * i
            box(1040, y, 510, 134, [gold, m][i], 15)
            box(1235, y - 6, 110, 14, g)
            icon(1102, y + 68, symbol, 72)
            txt(1345, y + 49, title, 32, n, "Kalam", limit=370)
            for j, line in enumerate(lines):
                txt(1345, y + 83 + 30 * j, line, 23, w=400, limit=382)
    elif layout == "timeline":
        box(50, 398, 1500, 290, white, 20, n)
        txt(349, 443, board["caption"], 29, n, "Kalam", limit=570)
        txt(1245, 443, board["note"], 26, g, limit=540)
        values = board["values"]
        for i, (val, label) in enumerate(zip(values, board["axis"])):
            x = 226 + 285 * i
            y = 630 - 122 * val / values[0]
            box(x - 94, y, 188, 630 - y, gold if i == 4 else m, 6, g)
            txt(x, y - 12, f"₹{val:,}", 28, limit=185)
            txt(x, 670, label, 24, limit=200)
            if not i:
                icon(x, 568, "truck", 83)
            else:
                icon(x - 143, y - 25, "arrow-down-right", 53, g)
        path("M90 633 H1510", n, w=3)
    elif layout == "flow":
        # Concept pattern VR-VL-001C: clean rounded flow nodes with connectors
        # instead of taped formula cards — for explanation topics without
        # number-heavy formulas (reasoning, language, strategy).
        for i, (h, p, v, d) in enumerate(board["nodes"]):
            x = 55 + 512 * i
            box(x, 402, 452, 272, white, 22, n)
            box(x + 2, 404, 448, 62, [m, gold, "#ffdfd4"][i], 20)
            box(x + 18, 424, 46, 46, g, 23)
            txt(x + 41, 457, str(i + 1), 25, white, limit=44)
            txt(x + 248, 447, h, 31, n, "Kalam", limit=352)
            icon(x + 226, 533, p, 74)
            txt(x + 226, 612, v, 27, g, limit=420)
            txt(x + 226, 650, d, 19, n, w=400, limit=430)
            if i < 2:
                icon(x + 482, 538, "arrow-right", 56, g)
    elif layout == "sketch":
        # Concept pattern VR-VL-002: hand-drawn whiteboard study board —
        # central question speech bubble, wobbly marker panels with pinned
        # sticky notes, dashed arrows and doodles (idea-board aesthetic).
        def sketch_box(x, y, w, h, fill=white, col=n, stroke=3.5):
            global s
            d = (
                f"M{x-2} {y+3} Q{x+w*0.5} {y-6} {x+w+3} {y+2} "
                f"Q{x+w+7} {y+h*0.5} {x+w-1} {y+h+3} "
                f"Q{x+w*0.5} {y+h+8} {x-3} {y+h-2} "
                f"Q{x-7} {y+h*0.5} {x-2} {y+3}Z"
            )
            s += f'<path d="{d}" fill="{fill}" stroke="{col}" stroke-width="{stroke}" stroke-linejoin="round"/>'

        def dashed(d, col=g):
            global s
            s += f'<path d="{d}" stroke="{col}" stroke-width="3.5" stroke-dasharray="11 9" stroke-linecap="round" fill="none"/>'

        # central speech bubble with the question
        sketch_box(360, 158, 880, 162, n, n)
        path("M762 316 L802 362 L840 316 Z", n, n)
        txt(800, 196, banner[0], 21, m, w=400, limit=820)
        txt(800, 246, banner[1], 33, white, limit=820)
        txt(800, 297, banner[2], 25, gold, limit=820)
        # pinned rule sticky, top right
        s += '<g transform="rotate(2 1415 235)">'
        sketch_box(1258, 168, 300, 138, gold, n)
        s += '<circle cx="1408" cy="168" r="9" fill="#08766d"/><circle cx="1405" cy="165" r="3" fill="#ffffff"/>'
        txt(1408, 218, "Golden rule", 26, n, "Kalam", limit=260)
        txt(1408, 256, board["rule"], 19, n, w=400, limit=268)
        s += "</g>"
        # dashed arrows bubble → panels
        dashed("M700 340 Q480 330 300 372")
        dashed("M802 364 L802 376")
        dashed("M905 340 Q1130 330 1310 372")
        # three wobbly panels
        for i, (h, p, v, d) in enumerate(board["nodes"]):
            x = 55 + 505 * i
            sketch_box(x, 380, 485, 272, white)
            s += f'<circle cx="{x+42}" cy="422" r="25" fill="none" stroke="{n}" stroke-width="3.5"/>'
            txt(x + 42, 431, str(i + 1), 26, n, "Kalam", limit=30)
            txt(x + 272, 432, h, 29, n, "Kalam", limit=360)
            path(f"M{x+120} 447 Q{x+272} 458 {x+424} 447", g, w=3)
            icon(x + 272, 508, p, 60)
            s += f'<g transform="rotate({[-1.5, 1.5, -1][i]} {x+272} 588)">'
            sketch_box(x + 82, 552, 380, 64, [m, gold, "#ffdfd4"][i], n, 2.5)
            s += f'<circle cx="{x+272}" cy="552" r="7" fill="{g}"/>'
            txt(x + 272, 594, v, 22, n, "Kalam", limit=352)
            s += "</g>"
            txt(x + 272, 638, d, 18, n, w=400, limit=430)
        # doodles
        icon(120, 205, "sparkles", 58, gold)
        icon(1508, 660, "pencil", 52, g)
        # exam strip
        sketch_box(55, 676, 1495, 184, "#eefaf6", n)
        icon(140, 768, "lightbulb", 84, g)
        txt(255, 712, "Exam trap", 28, n, "Kalam", limit=200)
        txt(620, 742, ex[0], 27, n, "Kalam", limit=560)
        txt(620, 790, ex[1], 21, n, w=400, limit=560)
        dashed("M960 768 H1030")
        path("M1022 760 L1034 768 L1022 776", g, w=3.5)
        txt(1300, 745, ex[2], 29, g, limit=470)
        txt(1300, 792, ex[3], 20, n, w=400, limit=470)
    else:
        raise ValueError(layout)
    if layout != "sketch":
        box(50, 712, 1500, 145, white, 26, g)
        icon(115, 784, "lightbulb", 68, g)
        txt(436, 767, ex[0], 30, n, "Kalam")
        txt(436, 815, ex[1], 25, n, w=400)
        path("M743 784 H822 l-18 -15 M822 784 l-18 15", g)
        txt(1182, 774, ex[2], 36, g)
        txt(1182, 817, ex[3], 24, n, w=400)
    svg = s + "</svg>"
    (tmp / f"{key}.svg").write_text(svg, encoding="utf8")
    (tmp / f"{key}-art.svg").write_text(
        re.sub(r"<text .*?</text>", "", svg), encoding="utf8"
    )
    pages.append((key, labels))
subprocess.run(["node", "render.cjs", tmp, *fonts.values(), fallback], check=True)
images = []
for key, labels in pages:
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    slide.shapes.add_picture(
        str(tmp / f"{key}-art.png"), 0, 0, prs.slide_width, prs.slide_height
    )
    for x, y, v, z, b, f, w, limit in labels:
        shape = slide.shapes.add_textbox(
            Pt((x - limit / 2) * 0.6),
            Pt((y - z * 0.96) * 0.6),
            Pt(limit * 0.6),
            Pt(z * 0.84),
        )
        frame = shape.text_frame
        frame.auto_size = MSO_AUTO_SIZE.NONE
        frame.word_wrap = False
        frame.vertical_anchor = MSO_ANCHOR.MIDDLE
        frame.margin_left = frame.margin_right = frame.margin_top = (
            frame.margin_bottom
        ) = 0
        para = frame.paragraphs[0]
        para.alignment = PP_ALIGN.CENTER
        para.text = v
        font = para.font
        font.name = f
        font.bold = w == 700
        font.size = Pt(z * 0.58)
        font.color.rgb = RGBColor.from_string(b[1:])
    if batch:
        Image.open(tmp / f"{key}.png").convert("RGB").save(out / f"{key}.webp", lossless=True)
        continue
    if cycle:
        Image.open(tmp / f"{key}.png").convert("RGB").save(out / "accounting-cycle.webp", lossless=True)
        work.cleanup()
        sys.exit(0)
    shutil.copy(tmp / f"{key}.png", out)
    im = Image.open(out / f"{key}.png").convert("RGB")
    images.append(im)
    im.save(out / f"{key}.webp", lossless=True)
if batch:
    work.cleanup()
    sys.exit(0)
prs.save(out / "Vriddhi-Hybrid.pptx")
images[0].save(
    out / "Vriddhi-Hybrid.pdf",
    save_all=True,
    append_images=images[1:],
    resolution=144,
    quality=96,
    subsampling=0,
)
(out / "metadata.json").write_text(
    json.dumps(
        [
            dict(board, asset=key, page=i, template="VR-VL-001", revision=2)
            for i, (board, (key, _)) in enumerate(zip(boards, pages), 1)
        ],
        ensure_ascii=False,
        indent=2,
    ),
    encoding="utf8",
)
shutil.copy("node_modules/lucide-static/LICENSE", out)
work.cleanup()
