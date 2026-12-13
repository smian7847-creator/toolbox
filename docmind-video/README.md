# DocMind: FYP Open House demo video

`python build.py` renders every slide, narrates the script offline (Windows SAPI voice, no network),
inserts your screen recordings and exports **`DocMind_AsadHaider.mp4`** (1920×1080, 16:9, H.264/AAC,
30 fps, 4:57) plus a matching **`DocMind_AsadHaider.srt`** subtitle file.
Requires: Python 3 + Pillow, ffmpeg/ffprobe on PATH, Windows.

## Your only job: record 6 clips of the real app

Drop them in `recordings/` with these exact names (mp4/mkv/mov/webm all work), then run `python build.py` again.
Until a clip exists, a yellow **PLACEHOLDER** card fills its slot. **Do not submit while any placeholder remains.**

| File | Slot | Shows on screen at | What to record |
|---|---|---|---|
| `01_teaser.mp4` | 6 s | 0:24–0:30 | Quick glimpse of the DocMind main window with sample files |
| `05a_library.mp4` | 22 s | 2:26–2:48 | My Library → add a **sample** folder → indexing progress overlay → indexed list (types, pages, categories) |
| `05b_search.mp4` | 32 s | 2:48–3:20 | Search: NL question → streamed answer + click a citation; out-of-scope question → evidence-gate refusal; Chat with File or scanned-image question (OCR + BLIP) |
| `05c_organize.mp4` | 23 s | 3:20–3:43 | Categories (Financial/Academic/Technical/Legal/Personal), move/filter a file; Duplicates: exact (SHA-256) + near-dup groups, side-by-side, move to Quarantine |
| `05d_settings.mp4` | 12 s | 3:43–3:55 | Settings: CPU threads, GGUF model picker, excluded folders (theme toggle optional) |
| `06_evaluation.mp4` | 7 s | 3:55–4:02 | Evaluation tab showing the benchmark results |

The narration runs over these clips. Clip audio is discarded, so you can record silently.

**Recording tips**
- Record at 1920×1080 (or any 16:9) with the Xbox Game Bar (`Win+Alt+R`) or OBS. Maximise DocMind and hide the taskbar.
- Use Windows display scaling ≥ 125% or zoom the app so UI text is readable at 1080p.
- Clips longer than the slot are automatically sped up (max 2×). Clips shorter than the slot hold their last frame. Aim for slot length +10–30%.
- The top-left 1000×160 px is covered by the step caption, so keep important UI out of that corner.
- **Privacy:** use only synthetic sample documents. Never show the loopback API token, `.env`, logs with tokens, your real home folders or notifications. Turn on Focus Assist before recording.

## Timeline (total 4:57, under the 5:00 limit)

| Time | Section |
|---|---|
| 0:00–0:30 | 1. Introduction: title card + live teaser |
| 0:30–1:00 | 2. Problem statement |
| 1:00–1:41 | 3. Proposed solution (5 cards revealed in sync) |
| 1:41–2:26 | 4. Design & methodology (architecture → ingestion → retrieval) |
| 2:26–3:55 | 5. Live demo (4 recordings, captioned per step) |
| 3:55–4:34 | 6. Results: Evaluation tab + Precision/Recall chart + test summary |
| 4:34–4:57 | 7. Conclusion, future work, thank-you card |

The boundaries differ from the brief by a few seconds. Sections 6 and 7 got extra time because their scripted
narration can't be read clearly in 30 s and 15 s. The time came from slack in the demo slots.

## Customising
- Script text, timings and slot instructions are in `SECTIONS` in `build.py`. TTS pronunciation fixes are in `PRON`.
- Voice: `set DOCMIND_VOICE=Microsoft David Desktop` (male) before building. Better still, record a team member reading the
  script and replace the per-section WAVs in `build/audio/` (the script regenerates them, so edit `tts()` to skip existing files).
- `python build.py --slides` renders only the slide PNGs (`build/slides/`) for review.
