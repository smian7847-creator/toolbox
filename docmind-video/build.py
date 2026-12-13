"""
DocMind FYP demo video builder (Open House & Job Fair).

Renders every slide (title, problem, solution, architecture, pipeline,
results, conclusion) at 1920x1080, generates offline English narration with
Windows SAPI, drops in your real DocMind screen recordings from ./recordings,
and exports DocMind_<TeamLead>.mp4 (H.264 + AAC, 30 fps, <= 5:00).

    python build.py              # full build
    python build.py --slides     # only render slide PNGs to build/slides

Missing recordings are replaced by a clearly-marked placeholder card so you
can preview the timing; the final video MUST use real recordings.
"""
import json, math, os, re, shutil, subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent
BUILD = ROOT / "build"
SLIDES = BUILD / "slides"
REC = ROOT / "recordings"
W, H, FPS = 1920, 1080, 30
TEAM_LEAD = "AsadHaider"
OUT = ROOT / f"DocMind_{TEAM_LEAD}.mp4"
VOICE = os.environ.get("DOCMIND_VOICE", "Microsoft Zira Desktop")
MAX_TOTAL = 300.0
MIN_TOTAL = 290.0

# ---------------------------------------------------------------- palette
BG = (14, 17, 23)
PANEL = (25, 25, 25)          # chart surface (#191919)
PANEL2 = (30, 36, 46)
BORDER = (52, 60, 74)
TEXT = (239, 239, 239)        # #efefef
TEXT2 = (156, 164, 178)
BLUE = (51, 140, 237)         # #338ced  series-1 (dark)
ORANGE = (231, 102, 36)       # #e76624  series-2 (dark)
AQUA = (0, 168, 136)
YELLOW = (210, 142, 5)
VIOLET = (152, 135, 239)
RED = (235, 98, 99)
GREEN = (10, 172, 35)

FONTS = Path(os.environ.get("WINDIR", r"C:\Windows")) / "Fonts"
def font(size, weight="regular"):
    name = {"regular": "segoeui.ttf", "semibold": "seguisb.ttf",
            "bold": "segoeuib.ttf", "mono": "consola.ttf"}[weight]
    return ImageFont.truetype(str(FONTS / name), size)

# Minimum on-screen text is 32 px (= 24 pt at 96 dpi) on every slide.
MIN_PX = 32

# ---------------------------------------------------------------- drawing helpers
def canvas():
    im = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(im)
    # subtle top accent line + footer
    d.rectangle([0, 0, W, 6], fill=BLUE)
    return im, d

def footer(d, section):
    f = font(MIN_PX)
    d.text((80, H - 62), "DocMind  ·  COMSATS University Islamabad, Wah Campus", font=f, fill=TEXT2)
    tw = d.textlength(section, font=f)
    d.text((W - 80 - tw, H - 62), section, font=f, fill=TEXT2)

def heading(d, title, kicker=None):
    y = 60
    if kicker:
        d.text((80, y), kicker.upper(), font=font(34, "semibold"), fill=BLUE)
        y += 50
    d.text((80, y), title, font=font(64, "bold"), fill=TEXT)
    return y + 100

def wrap(d, text, f, width):
    lines = []
    for para in text.split("\n"):
        words, cur = para.split(" "), ""
        for w_ in words:
            t = (cur + " " + w_).strip()
            if d.textlength(t, font=f) <= width:
                cur = t
            else:
                if cur: lines.append(cur)
                cur = w_
        lines.append(cur)
    return lines

def text_block(d, xy, text, f, fill, width, spacing=1.25, align="left"):
    x, y = xy
    lh = int(f.size * spacing)
    for ln in wrap(d, text, f, width):
        lx = x if align == "left" else x + (width - d.textlength(ln, font=f)) / 2
        d.text((lx, y), ln, font=f, fill=fill)
        y += lh
    return y

def box(d, rect, title, body=None, color=BLUE, active=True, title_size=34, body_size=MIN_PX, center=True):
    x0, y0, x1, y1 = rect
    fill = PANEL2 if active else (20, 23, 29)
    outline = color if active else BORDER
    d.rounded_rectangle(rect, radius=18, fill=fill, outline=outline, width=4 if active else 2)
    tcol = TEXT if active else (95, 102, 114)
    bcol = TEXT2 if active else (80, 86, 96)
    ft, fb = font(title_size, "bold"), font(body_size)
    tl = wrap(d, title, ft, x1 - x0 - 36)
    bl = wrap(d, body, fb, x1 - x0 - 36) if body else []
    th = len(tl) * int(ft.size * 1.2) + (12 if bl else 0) + len(bl) * int(fb.size * 1.2)
    y = (y0 + y1 - th) / 2 if center else y0 + 24
    for ln in tl:
        d.text(((x0 + x1 - d.textlength(ln, font=ft)) / 2, y), ln, font=ft, fill=tcol); y += int(ft.size * 1.2)
    y += 12 if bl else 0
    for ln in bl:
        d.text(((x0 + x1 - d.textlength(ln, font=fb)) / 2, y), ln, font=fb, fill=bcol); y += int(fb.size * 1.2)

def arrow(d, p0, p1, color=TEXT2, width=5, both=False):
    d.line([p0, p1], fill=color, width=width)
    def head(a, b):
        ang = math.atan2(b[1] - a[1], b[0] - a[0]); L = 20
        pts = [b, (b[0] - L * math.cos(ang - 0.45), b[1] - L * math.sin(ang - 0.45)),
                  (b[0] - L * math.cos(ang + 0.45), b[1] - L * math.sin(ang + 0.45))]
        d.polygon(pts, fill=color)
    head(p0, p1)
    if both: head(p1, p0)

def pill(d, xy, text, color, size=MIN_PX, pad=(26, 12), fg=None):
    f = font(size, "semibold")
    tw = d.textlength(text, font=f)
    x, y = xy
    rect = [x, y, x + tw + 2 * pad[0], y + size + 2 * pad[1] + 6]
    d.rounded_rectangle(rect, radius=(rect[3] - rect[1]) // 2, fill=PANEL2, outline=color, width=3)
    d.text((x + pad[0], y + pad[1]), text, font=f, fill=fg or TEXT)
    return rect

def dashed_rect(d, rect, color, dash=22, gap=14, width=3, r=0):
    x0, y0, x1, y1 = rect
    for (a, b, horiz, c) in [(x0, x1, True, y0), (x0, x1, True, y1), (y0, y1, False, x0), (y0, y1, False, x1)]:
        p = a
        while p < b:
            q = min(p + dash, b)
            d.line([(p, c), (q, c)] if horiz else [(c, p), (c, q)], fill=color, width=width)
            p = q + gap

def save(im, name):
    SLIDES.mkdir(parents=True, exist_ok=True)
    p = SLIDES / f"{name}.png"
    im.save(p)
    return p

# ---------------------------------------------------------------- slides
def slide_title():
    im, d = canvas()
    d.text((120, 120), "COMSATS University Islamabad, Wah Campus  ·  Open House & Job Fair",
           font=font(36, "semibold"), fill=BLUE)
    d.text((112, 200), "DocMind", font=font(170, "bold"), fill=TEXT)
    d.text((120, 410), "Universal Offline Desktop AI Search Assistant", font=font(60, "semibold"), fill=TEXT)
    d.line([(120, 520), (W - 120, 520)], fill=BORDER, width=2)
    d.text((120, 560), "TEAM", font=font(34, "semibold"), fill=TEXT2)
    rows = [("Asad Haider", "CIIT/SP23-BCS-004/WAH"), ("Muhammad Talha Tariq", "CIIT/SP23-BCS-110/WAH")]
    y = 615
    for n, r in rows:
        d.text((120, y), n, font=font(46, "bold"), fill=TEXT)
        d.text((760, y + 6), r, font=font(42, "mono"), fill=TEXT2)
        y += 72
    d.text((120, 790), "SUPERVISOR", font=font(34, "semibold"), fill=TEXT2)
    d.text((120, 840), "Ms. Samra Siddiqui", font=font(46, "bold"), fill=TEXT)
    d.text((560, 848), "Lecturer, Department of Computer Science", font=font(38), fill=TEXT2)
    d.text((120, 960), "BCS  ·  Session 2023–2027", font=font(36), fill=TEXT2)
    pill(d, (1360, 950), "100% Offline  ·  Private", AQUA, size=34)
    return save(im, "s1_title")

FILE_TILES = [("PDF", "contract_2024.pdf", RED), ("DOCX", "thesis_draft_v7.docx", BLUE),
              ("XLSX", "audit_q3.xlsx", GREEN), ("PPTX", "lecture_04.pptx", ORANGE),
              ("PNG", "scan_0012.png", VIOLET), ("PY", "pipeline.py", YELLOW),
              ("PDF", "contract_2024 (1).pdf", RED), ("DOCX", "thesis_draft_FINAL.docx", BLUE),
              ("JPG", "receipt_photo.jpg", VIOLET)]

def slide_problem(step):
    im, d = canvas()
    y0 = heading(d, "Thousands of private files. No safe way to search them.", "Problem Statement")
    # left panel: chaotic folders
    L = [80, y0 + 10, 930, 800]
    d.rounded_rectangle(L, radius=24, fill=PANEL, outline=BORDER, width=2)
    d.text((L[0] + 36, L[1] + 26), "Local folders today", font=font(42, "bold"), fill=TEXT)
    import random; rnd = random.Random(7)
    for i, (ext, name, col) in enumerate(FILE_TILES):
        cx = L[0] + 44 + (i % 3) * 268 + rnd.randint(-10, 10)
        cy = L[1] + 104 + (i // 3) * 150 + rnd.randint(-8, 8)
        d.rounded_rectangle([cx, cy, cx + 240, cy + 128], radius=14, fill=PANEL2, outline=col, width=3)
        d.text((cx + 18, cy + 14), ext, font=font(40, "bold"), fill=col)
        nm = name if d.textlength(name, font=font(MIN_PX)) < 220 else name[:11] + "…"
        d.text((cx + 18, cy + 72), nm, font=font(MIN_PX), fill=TEXT2)
    # right panel: cloud AI
    R = [990, y0 + 10, W - 80, 800]
    d.rounded_rectangle(R, radius=24, fill=PANEL, outline=BORDER, width=2)
    d.text((R[0] + 36, R[1] + 26), "Cloud AI assistants", font=font(42, "bold"), fill=TEXT)
    cx, cy = (R[0] + R[2]) // 2, R[1] + 250
    for (dx, dy, r) in [(-110, 20, 85), (0, -30, 110), (115, 20, 85)]:
        d.ellipse([cx + dx - r, cy + dy - r, cx + dx + r, cy + dy + r], fill=PANEL2, outline=ORANGE, width=4)
    d.rectangle([cx - 190, cy + 20, cx + 190, cy + 100], fill=PANEL2)
    d.line([(cx - 195, cy + 105), (cx + 200, cy + 105)], fill=ORANGE, width=4)
    t = "External server"; d.text((cx - d.textlength(t, font=font(36, "bold")) / 2, cy + 30), t, font=font(36, "bold"), fill=TEXT)
    arrow(d, (cx, R[3] - 70), (cx, cy + 130), color=RED, width=6)
    t = "Upload private files  ·  needs internet"
    d.text((cx - d.textlength(t, font=font(MIN_PX)) / 2, R[3] - 60), t, font=font(MIN_PX), fill=TEXT2)
    if step >= 2:
        labels = [("Privacy Risks", RED), ("Cloud Dependency", ORANGE),
                  ("Keyword Search Limitations", YELLOW), ("Duplicate Clutter", VIOLET)]
        x = 80
        widths = [d.textlength(l, font=font(36, "semibold")) + 60 for l, _ in labels]
        gap = (W - 160 - sum(widths)) / 3
        for (l, c), wdt in zip(labels, widths):
            pill(d, (x, 840), l, c, size=36, pad=(30, 14))
            x += wdt + gap
    footer(d, "2 · Problem")
    return save(im, f"s2_problem_{step}")

SOLUTION_CARDS = [
    ("100% Offline & Zero-Cloud", "Zero outbound network calls. Models run on your PC.", AQUA),
    ("Hybrid Search", "FAISS semantic vectors + BM25 + exact symbol lookup, fused with RRF", BLUE),
    ("Grounded Local RAG", "Evidence gate against hallucination, Qwen2.5-1.5B GGUF, file + page citations", VIOLET),
    ("Multi-Format OCR & Vision QA", "Tesseract OCR + BLIP VQA for scanned PDFs and images", ORANGE),
    ("Smart Organization", "Auto-categorization, exact & near-duplicate quarantine", YELLOW),
]

def slide_solution(n):
    im, d = canvas()
    y0 = heading(d, "DocMind: private AI search that never leaves your PC", "Proposed Solution")
    cw, ch, g = 560, 330, 40
    pos = [(80, y0 + 10), (80 + cw + g, y0 + 10), (80 + 2 * (cw + g), y0 + 10),
           (80 + (cw + g) // 2, y0 + 10 + ch + g), (80 + (cw + g) // 2 + cw + g, y0 + 10 + ch + g)]
    for i, ((t, b, c), (x, y)) in enumerate(zip(SOLUTION_CARDS, pos)):
        on = i < n
        d.rounded_rectangle([x, y, x + cw, y + ch], radius=22, fill=PANEL2 if on else (19, 22, 28),
                            outline=c if on else BORDER, width=4 if on else 2)
        if not on: continue
        d.ellipse([x + 30, y + 30, x + 96, y + 96], fill=c)
        num = str(i + 1); f = font(40, "bold")
        d.text((x + 63 - d.textlength(num, font=f) / 2, y + 36), num, font=f, fill=BG)
        text_block(d, (x + 120, y + 36), t, font(40, "bold"), TEXT, cw - 150, spacing=1.15)
        text_block(d, (x + 34, y + 150), b, font(MIN_PX + 2), TEXT2, cw - 68, spacing=1.3)
    footer(d, "3 · Solution")
    return save(im, f"s3_solution_{n}")

BADGES = [(".NET 10 WPF (C# MVVM)", BLUE), ("Python FastAPI", AQUA), ("FAISS + BM25 + RRF", ORANGE),
          ("BAAI/bge-small-en", VIOLET), ("Qwen2.5-1.5B GGUF", YELLOW), ("Tesseract OCR + BLIP", RED)]

def badges_row(d, y, items):
    f = font(MIN_PX, "semibold")
    widths = [d.textlength(t, font=f) + 44 for t, _ in items]
    gap = (W - 160 - sum(widths)) / (len(items) - 1)
    x = 80
    for (t, c), wdt in zip(items, widths):
        pill(d, (x, y), t, c, size=MIN_PX, pad=(22, 10))
        x += wdt + gap

def slide_architecture():
    im, d = canvas()
    y0 = heading(d, "Decoupled two-tier local architecture", "Design & Methodology")
    B = [80, y0 + 10, W - 80, 770]
    dashed_rect(d, B, AQUA, width=3)
    t = "User's Windows PC  ·  no outbound network"
    d.rectangle([B[0] + 30, B[1] - 24, B[0] + 60 + d.textlength(t, font=font(MIN_PX, "semibold")), B[1] + 24], fill=BG)
    d.text((B[0] + 45, B[1] - 20), t, font=font(MIN_PX, "semibold"), fill=AQUA)
    bw, gap, top, bot = 360, 66, B[1] + 80, B[3] - 50
    xs = [B[0] + 50 + i * (bw + gap) for i in range(4)]
    items = [("Desktop Client", ".NET 10 WPF\nC# · MVVM", BLUE),
             ("Local Gateway", "FastAPI\nREST + SSE\nauthenticated loopback", AQUA),
             ("AI & Ingestion Pipelines", "Python\nOCR · embeddings · RAG", VIOLET),
             ("Local Storage & Models", "FAISS · SQLite\nGGUF / ONNX models", ORANGE)]
    for x, (t_, b_, c) in zip(xs, items):
        box(d, [x, top, x + bw, bot], t_, b_, color=c, title_size=40, body_size=34)
    labels = ["HTTP / SSE", "in-process", "read / write"]
    for i in range(3):
        a, b = xs[i] + bw + 8, xs[i + 1] - 8
        ym = (top + bot) // 2
        arrow(d, (a, ym), (b, ym), color=TEXT2, width=5, both=True)
    badges_row(d, 800, BADGES[:3]); badges_row(d, 890, BADGES[3:])
    footer(d, "4 · Design")
    return save(im, "s4_architecture")

def slide_pipeline(active):
    im, d = canvas()
    y0 = heading(d, "Dual-engine workflow", "Design & Methodology")
    lanes = {
        "ingest": ("Ingestion Engine", AQUA, y0 + 10, [
            ("File Watchdog", "+ Huey task queue"),
            ("Extract", "PyMuPDF · Office · Tesseract OCR · BLIP"),
            ("Chunk", "text chunking"),
            ("Embed", "BAAI/bge-small-en"),
            ("Index", "FAISS + BM25"),
        ]),
        "retrieve": ("Retrieval & RAG Engine", BLUE, y0 + 360, [
            ("Hybrid Search", "vectors + BM25 + symbols"),
            ("RRF Fusion", "reciprocal rank"),
            ("Evidence Gate", "multi-signal check"),
            ("Qwen2.5-1.5B", "local GGUF streaming"),
            ("Cited Answer", "grounding check + citations"),
        ]),
    }
    bw, gap = 310, 50
    for key, (title, col, y, steps) in lanes.items():
        on = active in (key, "both")
        d.text((80, y), title, font=font(40, "bold"), fill=col if on else (95, 102, 114))
        top, bot = y + 64, y + 290
        for i, (t_, b_) in enumerate(steps):
            x = 80 + i * (bw + gap)
            box(d, [x, top, x + bw, bot], t_, b_, color=col, active=on, title_size=36, body_size=MIN_PX)
            if i < len(steps) - 1:
                arrow(d, (x + bw + 6, (top + bot) // 2), (x + bw + gap - 6, (top + bot) // 2),
                      color=col if on else BORDER, width=5)
    # index feeds retrieval
    xi = 80 + 4 * (bw + gap) + bw // 2
    yi_top = lanes["ingest"][2] + 290
    yr = lanes["retrieve"][2] + 64
    ym = yr + 113
    d.line([(xi, yi_top + 6), (xi, yi_top + 30)], fill=TEXT2, width=4)
    d.line([(xi, yi_top + 30), (46, yi_top + 30)], fill=TEXT2, width=4)
    d.line([(46, yi_top + 30), (46, ym)], fill=TEXT2, width=4)
    arrow(d, (46, ym), (74, ym), color=TEXT2, width=4)
    footer(d, "4 · Design")
    return save(im, f"s4_pipeline_{active}")

def bar_chart(d, rect, groups, series, maxv=1.0):
    """Grouped bars: thin marks, 4px rounded data-ends, 2px gap, recessive grid."""
    x0, y0, x1, y1 = rect
    d.rounded_rectangle(rect, radius=20, fill=PANEL)
    px0, py0, px1, py1 = x0 + 110, y0 + 120, x1 - 40, y1 - 90
    fsm = font(MIN_PX)
    # legend (>= 2 series)
    lx = px0
    for name, col, _ in series:
        d.rounded_rectangle([lx, y0 + 44, lx + 30, y0 + 74], radius=4, fill=col)
        d.text((lx + 42, y0 + 36), name, font=fsm, fill=TEXT)
        lx += 42 + d.textlength(name, font=fsm) + 50
    for v in [0, 0.25, 0.5, 0.75, 1.0]:
        y = py1 - (py1 - py0) * v / maxv
        d.line([(px0, y), (px1, y)], fill=(48, 48, 48) if v else (110, 110, 110), width=1 if v else 2)
        lab = f"{v:.2f}"
        d.text((px0 - 16 - d.textlength(lab, font=fsm), y - 20), lab, font=fsm, fill=TEXT2)
    gw = (px1 - px0) / len(groups)
    bwid = 120
    for gi, g in enumerate(groups):
        gc = px0 + gw * (gi + 0.5)
        tot = len(series) * bwid + (len(series) - 1) * 2
        for si, (name, col, vals) in enumerate(series):
            bx = gc - tot / 2 + si * (bwid + 2)
            v = vals[gi]
            top = py1 - (py1 - py0) * v / maxv
            d.rounded_rectangle([bx, top, bx + bwid, py1], radius=4, fill=col)
            d.rectangle([bx, top + 4, bx + bwid, py1], fill=col)
            lab = f"{v:.2f}"; fb = font(40, "bold")
            d.text((bx + bwid / 2 - d.textlength(lab, font=fb) / 2, top - 54), lab, font=fb, fill=TEXT)
        fg = font(36, "semibold")
        d.text((gc - d.textlength(g, font=fg) / 2, py1 + 20), g, font=fg, fill=TEXT)

def slide_results():
    im, d = canvas()
    y0 = heading(d, "Retrieval quality and offline verification", "Results & Evaluation")
    bar_chart(d, [80, y0 + 10, 1100, 1000],
              ["Precision@5", "Recall@5"],
              [("DocMind hybrid", BLUE, [0.86, 0.89]), ("BM25 baseline", ORANGE, [0.54, 0.58])])
    tiles = [("362", "automated suite tests passed", BLUE), ("13", "latest-change regression tests passed", VIOLET),
             ("7 / 7", "packaged offline acceptance checks", AQUA), ("0", "outbound network calls", GREEN)]
    x, y, tw, th = 1150, y0 + 10, W - 80 - 1150, 200
    for big, small, c in tiles:
        d.rounded_rectangle([x, y, x + tw, y + th - 16], radius=20, fill=PANEL, outline=BORDER, width=2)
        d.rectangle([x, y + 20, x + 8, y + th - 36], fill=c)
        d.text((x + 40, y + 14), big, font=font(80, "bold"), fill=TEXT)
        text_block(d, (x + 40, y + 112), small, font(MIN_PX), TEXT2, tw - 60)
        y += th
    return save(im, "s6_results")

def slide_conclusion():
    im, d = canvas()
    y0 = heading(d, "Fast, grounded AI search, 100% on your own PC", "Conclusion")
    d.text((80, y0 + 10), "Key contributions", font=font(40, "bold"), fill=TEXT)
    contrib = [("100% Offline Privacy", AQUA), ("Hybrid RAG + OCR/VQA", BLUE),
               ("Grounded Citations", VIOLET), ("Smart Organization", YELLOW)]
    f = font(38, "semibold")
    widths = [d.textlength(t, font=f) + 64 for t, _ in contrib]
    gap = (W - 160 - sum(widths)) / 3; x = 80
    for (t, c), wdt in zip(contrib, widths):
        pill(d, (x, y0 + 80), t, c, size=38, pad=(32, 16)); x += wdt + gap
    d.text((80, y0 + 230), "Future enhancements", font=font(40, "bold"), fill=TEXT)
    fut = [("GPU / CUDA Acceleration", "Optional GPU inference for faster indexing and answers"),
           ("Multilingual Embeddings", "Multi-language models and fluent Roman Urdu support"),
           ("Cross-Document Knowledge Graph", "Link entities and facts across the whole library")]
    cw = (W - 160 - 80) / 3
    for i, (t, b) in enumerate(fut):
        x = 80 + i * (cw + 40); y = y0 + 300
        d.rounded_rectangle([x, y, x + cw, y + 330], radius=22, fill=PANEL2, outline=BORDER, width=2)
        text_block(d, (x + 36, y + 34), t, font(40, "bold"), TEXT, cw - 72, spacing=1.15)
        text_block(d, (x + 36, y + 170), b, font(MIN_PX + 2), TEXT2, cw - 72)
    footer(d, "7 · Conclusion")
    return save(im, "s7_conclusion")

def slide_thanks():
    im, d = canvas()
    f1 = font(150, "bold"); t = "Thank you"
    d.text(((W - d.textlength(t, font=f1)) / 2, 180), t, font=f1, fill=TEXT)
    t = "DocMind · Universal Offline Desktop AI Search Assistant"; f2 = font(48, "semibold")
    d.text(((W - d.textlength(t, font=f2)) / 2, 400), t, font=f2, fill=BLUE)
    lines = [("Asad Haider  ·  CIIT/SP23-BCS-004/WAH", font(42), TEXT),
             ("Muhammad Talha Tariq  ·  CIIT/SP23-BCS-110/WAH", font(42), TEXT),
             ("Supervisor: Ms. Samra Siddiqui", font(42, "semibold"), TEXT),
             ("COMSATS University Islamabad, Wah Campus", font(38), TEXT2)]
    y = 560
    for s, f, c in lines:
        d.text(((W - d.textlength(s, font=f)) / 2, y), s, font=f, fill=c); y += 80
    return save(im, "s7_thanks")

def caption_overlay(text, step):
    """Transparent 1920x1080 PNG with a corner step caption for screen recordings."""
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    f, fs = font(40, "bold"), font(30, "semibold")
    tw = max(d.textlength(text, font=f), d.textlength(step, font=fs))
    d.rounded_rectangle([36, 36, 36 + tw + 64, 36 + 118], radius=18, fill=(14, 17, 23, 228), outline=BLUE + (255,), width=3)
    d.text((68, 46), step, font=fs, fill=BLUE + (255,))
    d.text((68, 84), text, font=f, fill=TEXT + (255,))
    SLIDES.mkdir(parents=True, exist_ok=True)
    p = SLIDES / f"cap_{re.sub(r'[^a-z0-9]+', '_', text.lower())}.png"
    im.save(p)
    return p

def placeholder(slot, title, todo):
    im, d = canvas()
    dashed_rect(d, [60, 60, W - 60, H - 60], YELLOW, width=4)
    d.text((120, 130), "PLACEHOLDER: replace with a real DocMind screen recording", font=font(44, "bold"), fill=YELLOW)
    d.text((120, 210), title, font=font(64, "bold"), fill=TEXT)
    d.text((120, 310), f"Save the recording as  recordings/{slot}.mp4  and rebuild.", font=font(38, "mono"), fill=TEXT2)
    y = 400
    for t in todo:
        y = text_block(d, (150, y), "•  " + t, font(38), TEXT, W - 320) + 14
    return save(im, f"ph_{slot}")

# ---------------------------------------------------------------- script
# `say` is what the TTS voice reads (pronunciation-tuned); `text` is the
# script as written, used for the .srt subtitle file.
PRON = [("Assalam-o-Alaikum", "Assalamu Alaikum"), ("Qwen2.5", "Kwen 2.5"), ("Qwen", "Kwen"),
        ("BGE-small-en", "B G E small"), ("PyMuPDF", "Pie Mu P D F"), ("FAISS", "Face"),
        ("BM25", "B M 25"), (".NET 10", "dot net 10"), ("C#", "C sharp"), ("FastAPI", "Fast A P I"),
        ("Precision@5", "precision at 5"), ("Recall@5", "recall at 5"), ("—", ", "), ("BLIP", "Blip"),
        ("DocMind", "Doc Mind"), ("Talha Tariq", "Tullha Taareek"), ("Samra Siddiqui", "Sumra Siddeeqi")]

def say(t):
    for a, b in PRON: t = t.replace(a, b)
    return t

SECTIONS = [
  dict(id="s1", dur=30, text=(
    "Assalam-o-Alaikum and welcome. We are Asad Haider and Muhammad Talha Tariq, supervised by Ms. Samra Siddiqui "
    "from the Department of Computer Science, COMSATS University Islamabad, Wah Campus. Today we present DocMind — "
    "a Universal Offline Desktop AI Search Assistant built for private, intelligent document search and management "
    "entirely on a local Windows PC."),
    shots=[("img", "s1_title", 24.0),
           ("rec", "01_teaser", 6.0, "DocMind desktop app", "Live preview",
            ["5–6 s glimpse of the DocMind main window (My Library or Search) with sample files"])]),
  dict(id="s2", dur=30, text=(
    "Legal practitioners, researchers, financial auditors, and students manage thousands of confidential local files "
    "across PDFs, Office documents, code, and scanned images. Traditional keyword search misses semantic meaning, while "
    "cloud AI assistants require uploading private data to external servers and fail without internet access. Users "
    "need fast, intelligent document search and organization without compromising data privacy."),
    shots=[("img", "s2_problem_1", 11.0), ("img", "s2_problem_2", 19.0)]),
  dict(id="s3", dur=41, text=(
    "Our proposed solution, DocMind, is a 100% offline desktop AI assistant. Unlike cloud tools, every embedding model, "
    "OCR engine, and local language model runs directly on the user's machine with zero internet dependency. DocMind "
    "combines semantic vector search, keyword matching, and an anti-hallucination evidence gate so answers are grounded "
    "directly in user documents with verifiable file and page citations—alongside automated categorization and safe "
    "duplicate cleanup."),
    shots=[("img", "s3_solution_1", 8.0), ("img", "s3_solution_2", 9.0), ("img", "s3_solution_3", 8.0),
           ("img", "s3_solution_4", 6.0), ("img", "s3_solution_5", 10.0)]),
  dict(id="s4", dur=45, text=(
    "DocMind uses a decoupled two-tier local architecture: a C# .NET 10 WPF desktop client communicating over "
    "authenticated loopback HTTP and Server-Sent Events with a Python FastAPI AI backend. During ingestion, a file "
    "watchdog and background queue extract text from PDFs, Office files, code, and scanned images using PyMuPDF, "
    "Tesseract OCR, and BLIP, then build a dual FAISS vector and BM25 lexical index using BGE-small-en embeddings. "
    "During search, queries pass through Reciprocal Rank Fusion and a multi-signal evidence gate before our local "
    "quantized Qwen2.5 model streams cited answers."),
    shots=[("img", "s4_architecture", 15.0), ("img", "s4_pipeline_ingest", 17.0), ("img", "s4_pipeline_retrieve", 13.0)]),
  dict(id="s5a", dur=22, text=(
    "Let's see DocMind working live. Starting in My Library, we select a sample folder; the background pipeline "
    "extracts, runs OCR, and indexes all supported files in real time."),
    shots=[("rec", "05a_library", 22.0, "Folder indexing & My Library", "Live demo · Step 1",
            ["Click Add Folder, choose a folder of SAMPLE documents (PDF, DOCX, XLSX, scanned PNG)",
             "Show the indexing progress overlay", "Show the indexed list: file types, page counts, categories"])]),
  dict(id="s5b", dur=32, text=(
    "Moving to Search, we ask a natural language question—DocMind retrieves the most relevant passages and streams a "
    "grounded answer with exact source citations. If we ask something not present in the documents, the "
    "anti-hallucination evidence gate safely refuses rather than guessing. We can also scope chat to a single file or "
    "ask questions about scanned images using OCR and BLIP."),
    shots=[("rec", "05b_search", 32.0, "Grounded search · Evidence gate · Chat with file", "Live demo · Step 2",
            ["Type a natural-language question; show the streamed answer and click a citation",
             "Ask an out-of-scope question; show the evidence gate refusing",
             "Pin one sample file (Chat with File) or ask about a sample scanned image"])]),
  dict(id="s5c", dur=23, text=(
    "Next, the Categories view organizes files automatically by domain, while the Duplicate Manager detects exact and "
    "near-duplicate files and moves unwanted copies safely to quarantine without accidental data loss."),
    shots=[("rec", "05c_organize", 23.0, "Categories & Duplicate Manager", "Live demo · Step 3",
            ["Categories: Financial, Academic, Technical, Legal, Personal; move or filter a file",
             "Duplicates: exact (SHA-256) and near-duplicate groups, side-by-side view",
             "Move a copy to Quarantine"])]),
  dict(id="s5d", dur=12, text=(
    "Finally, Settings lets users configure CPU threads, local models, and excluded folders."),
    shots=[("rec", "05d_settings", 12.0, "Settings & excluded folders", "Live demo · Step 4",
            ["CPU thread setting, local GGUF model picker, excluded folders list",
             "Optional: dark/light theme toggle. Never show the API token field"])]),
  dict(id="s6", dur=39, text=(
    "To evaluate DocMind, we built a quantitative benchmarking suite inside the application itself. Against a standard "
    "BM25 keyword baseline, our semantic hybrid retrieval engine achieves a Precision@5 of 0.86 and Recall@5 of 0.89, "
    "compared to 0.54 and 0.58 for BM25 alone. Across system verification, 362 automated tests, 13 targeted "
    "regression checks, and our packaged offline acceptance tests passed with zero outbound network requests, "
    "confirming both retrieval quality and strict offline privacy."),
    shots=[("rec", "06_evaluation", 7.0, "Built-in Evaluation tab", "Results",
            ["Open the Evaluation tab and run / show the benchmark results"]),
           ("img", "s6_results", 32.0)]),
  dict(id="s7", dur=23, text=(
    "In conclusion, DocMind demonstrates that fast, grounded, multi-modal AI search and document organization can run "
    "100% locally on consumer desktop hardware. Future enhancements include optional GPU acceleration, expanded "
    "multilingual model support, and cross-document knowledge graphs. Thank you for watching."),
    shots=[("img", "s7_conclusion", 16.0), ("img", "s7_thanks", 7.0)]),
]

LEAD_IN = 0.45   # seconds of silence before each section's narration

# ---------------------------------------------------------------- build steps
def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if r.returncode != 0:
        sys.stderr.write(r.stderr[-3000:]); raise SystemExit(f"command failed: {cmd[0]}")
    return r

def probe_dur(p):
    r = run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "json", str(p)])
    return float(json.loads(r.stdout)["format"]["duration"])

def render_slides():
    slide_title()
    for s in (1, 2): slide_problem(s)
    for n in range(1, 6): slide_solution(n)
    slide_architecture()
    for a in ("ingest", "retrieve"): slide_pipeline(a)
    slide_results(); slide_conclusion(); slide_thanks()

def tts(sec):
    """Narrate one section; speed up slightly (max rate +2) only if it would overrun."""
    out_dir = BUILD / "audio"; out_dir.mkdir(parents=True, exist_ok=True)
    txt = out_dir / f"{sec['id']}.txt"; txt.write_text(say(sec["text"]), encoding="utf-8")
    wav = out_dir / f"{sec['id']}.wav"
    budget = sec["dur"] - LEAD_IN - 0.6
    for rate in (0, 1, 2):
        run(["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", str(ROOT / "tts.ps1"),
             "-TextFile", str(txt), "-OutWav", str(wav), "-Rate", str(rate), "-Voice", VOICE])
        dur = probe_dur(wav)
        if dur <= budget: return wav, dur, rate
    raise SystemExit(f"{sec['id']}: narration {dur:.1f}s does not fit {sec['dur']}s even at rate +2")

ENC = ["-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-r", str(FPS),
       "-video_track_timescale", "30000"]

def shot_clip(shot, idx, notes):
    out = BUILD / "clips" / f"{idx:02d}.mp4"; out.parent.mkdir(parents=True, exist_ok=True)
    if shot[0] == "img":
        _, name, dur = shot
        run(["ffmpeg", "-y", "-loop", "1", "-framerate", str(FPS), "-t", f"{dur}", "-i", str(SLIDES / f"{name}.png"),
             "-vf", "format=yuv420p", *ENC, "-an", str(out)])
        return out
    _, slot, dur, cap, step, todo = shot
    src = next((p for p in sorted(REC.glob(f"{slot}.*")) if p.suffix.lower() in (".mp4", ".mkv", ".mov", ".avi", ".webm")), None)
    if src is None:
        notes.append(f"MISSING recording: recordings/{slot}.mp4 ({dur:.0f}s) -> placeholder used")
        img = placeholder(slot, cap, todo)
        run(["ffmpeg", "-y", "-loop", "1", "-framerate", str(FPS), "-t", f"{dur}", "-i", str(img),
             "-vf", "format=yuv420p", *ENC, "-an", str(out)])
        return out
    sdur = probe_dur(src)
    speed = 1.0
    if sdur > dur:
        speed = min(sdur / dur, 2.0)
        notes.append(f"{slot}: recording {sdur:.1f}s sped up x{speed:.2f} to fit {dur:.0f}s"
                     + ("  (STILL TOO LONG: trim it)" if sdur / dur > 2.0 else ""))
    elif sdur < dur - 0.5:
        notes.append(f"{slot}: recording {sdur:.1f}s shorter than {dur:.0f}s, last frame held")
    capimg = caption_overlay(cap, step)
    bg = "0x%02x%02x%02x" % BG
    vf = (f"[0:v]setpts=PTS/{speed:.4f},fps={FPS},scale={W}:{H}:force_original_aspect_ratio=decrease:flags=lanczos,"
          f"pad={W}:{H}:(ow-iw)/2:(oh-ih)/2:color={bg},setsar=1,tpad=stop_mode=clone:stop_duration={dur},"
          f"trim=duration={dur}[v];[v][1:v]overlay=0:0,format=yuv420p")
    run(["ffmpeg", "-y", "-i", str(src), "-i", str(capimg), "-filter_complex", vf, *ENC, "-an", str(out)])
    return out

def build():
    BUILD.mkdir(exist_ok=True); REC.mkdir(exist_ok=True)
    render_slides()
    total = sum(s["dur"] for s in SECTIONS)
    assert MIN_TOTAL <= total <= MAX_TOTAL, f"total {total}s outside {MIN_TOTAL}-{MAX_TOTAL}"
    notes, seg_files, srt, t0, idx = [], [], [], 0.0, 0
    for sec in SECTIONS:
        assert abs(sum(s[2] for s in sec["shots"]) - sec["dur"]) < 1e-6, f"{sec['id']}: shots != dur"
        wav, ndur, rate = tts(sec)
        print(f"  {sec['id']}: narration {ndur:5.1f}s / {sec['dur']}s (rate {rate:+d})")
        # video for the section: shots concatenated, 0.3 s fade at both ends
        clips = []
        for sh in sec["shots"]:
            clips.append(shot_clip(sh, idx, notes)); idx += 1
        lst = BUILD / f"{sec['id']}_list.txt"
        lst.write_text("".join(f"file '{c.as_posix()}'\n" for c in clips))
        seg = BUILD / f"seg_{sec['id']}.mp4"
        d = sec["dur"]
        af = f"adelay={int(LEAD_IN*1000)},apad,atrim=duration={d},aresample=48000"
        run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-i", str(wav),
             "-filter_complex", f"[0:v]fade=in:st=0:d=0.3,fade=out:st={d-0.3}:d=0.3,format=yuv420p[v];[1:a]{af}[a]",
             "-map", "[v]", "-map", "[a]", *ENC, "-c:a", "pcm_s16le", "-t", str(d), str(seg.with_suffix(".mkv"))])
        seg_files.append(seg.with_suffix(".mkv"))
        # subtitles: split narration into sentences, time by word count
        sents = [s.strip() for s in re.split(r"(?<!Ms\.)(?<!Mr\.)(?<!Dr\.)(?<=[.!?])\s+", sec["text"]) if s.strip()]
        words = [len(s.split()) for s in sents]; tw = sum(words)
        t = t0 + LEAD_IN
        for s, w_ in zip(sents, words):
            dt = ndur * w_ / tw
            srt.append((t, t + dt, s)); t += dt
        t0 += d
    lst = BUILD / "all_list.txt"
    lst.write_text("".join(f"file '{p.as_posix()}'\n" for p in seg_files))
    # final: loudness-normalise narration to -16 LUFS (speech standard); no music
    run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(lst),
         "-map", "0:v", "-map", "0:a", "-c:v", "copy", "-aspect", "16:9",
         "-af", "highpass=f=70,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000",
         "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
         "-movflags", "+faststart", "-metadata", "title=DocMind – Universal Offline Desktop AI Search Assistant",
         str(OUT)])
    def ts(x):
        ms = int(round(x * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
        return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"
    OUT.with_suffix(".srt").write_text("\n".join(f"{i}\n{ts(a)} --> {ts(b)}\n{t}\n" for i, (a, b, t) in enumerate(srt, 1)),
                                       encoding="utf-8")
    # verification report
    r = run(["ffprobe", "-v", "error", "-show_entries", "format=duration:stream=codec_type,codec_name,width,height,r_frame_rate,sample_rate",
             "-of", "json", str(OUT)])
    info = json.loads(r.stdout)
    dur = float(info["format"]["duration"])
    v = next(s for s in info["streams"] if s["codec_type"] == "video")
    print(f"\nOutput: {OUT.name}  {dur:.2f}s ({int(dur//60)}:{dur%60:05.2f})  {v['width']}x{v['height']}  {v['codec_name']}  {v['r_frame_rate']} fps")
    print("CHECK duration <= 5:00:", "PASS" if dur <= 300.0 else "FAIL", "| >= 4:50:", "PASS" if dur >= 290 else "FAIL")
    print("CHECK 1920x1080:", "PASS" if (v["width"], v["height"]) == (W, H) else "FAIL")
    for n in notes: print("NOTE:", n)

if __name__ == "__main__":
    if "--slides" in sys.argv:
        render_slides(); print(f"slides -> {SLIDES}")
    else:
        build()
