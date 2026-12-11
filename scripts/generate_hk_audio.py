#!/usr/bin/env python3
"""
馮Sir魔法言語小天地 v3 — 香港粵語發音示範 MP3 批量生成腳本
使用微軟 Edge 粵語男聲（zh-HK-WanLungNeural）為 8 組×6 級及辨音干擾詞生成標準粵語音檔，
並自動更新 js/audio-manifest.js（防止缺少音檔時瀏覽器報 404）。
"""
import asyncio
import json
import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "assets" / "audio"
MANIFEST_PATH = ROOT / "js" / "audio-manifest.js"
VOICE = os.environ.get("HK_TTS_VOICE", "zh-HK-WanLungNeural")
CONCURRENCY = 3
RETRIES = 3
TIMEOUT_SEC = 18


def load_articulation_items():
    node_code = (
        "global.window={};"
        "require('./js/articulation-data.js');"
        "console.log(JSON.stringify(window.FUNG_ARTICULATION_GROUPS));"
    )
    out = subprocess.check_output(["node", "-e", node_code], cwd=str(ROOT), text=True)
    groups = json.loads(out)
    tasks = []
    for grp in groups:
        for lv in grp["levels"]:
            for item in lv["items"]:
                text = item.get("speechText") or item["text"]
                tasks.append((item["id"], text))
                if item.get("foilWord"):
                    tasks.append((f"{item['id']}-foil", item["foilWord"]))
    return tasks


async def synth_one(sem, key, text):
    import edge_tts

    out_path = AUDIO_DIR / f"{key}.mp3"
    if out_path.exists() and out_path.stat().st_size > 500:
        return key, True, "cached"
    if out_path.exists():
        out_path.unlink(missing_ok=True)

    async with sem:
        last_err = None
        for attempt in range(1, RETRIES + 1):
            try:
                comm = edge_tts.Communicate(text=text, voice=VOICE)
                await asyncio.wait_for(comm.save(str(out_path)), timeout=TIMEOUT_SEC)
                if out_path.exists() and out_path.stat().st_size > 500:
                    await asyncio.sleep(0.12)
                    return key, True, f"ok#{attempt}"
            except Exception as exc:
                last_err = exc
                out_path.unlink(missing_ok=True)
                await asyncio.sleep(0.7 * attempt)
        return key, False, str(last_err)


def write_manifest():
    keys = sorted(
        p.stem for p in AUDIO_DIR.glob("*.mp3") if p.is_file() and p.stat().st_size > 500
    )
    js_lines = [
        "/**",
        " * 馮Sir魔法言語小天地 v3 — 本機預載粵語發音 MP3 清單（自動生成）",
        " */",
        f"window.FUNG_AUDIO_FILES = new Set({json.dumps(keys, ensure_ascii=False, indent=2)});",
        ""
    ]
    MANIFEST_PATH.write_text("\n".join(js_lines), encoding="utf-8")
    return len(keys)


async def main():
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    tasks = load_articulation_items()
    print(f"Loaded {len(tasks)} audio targets for voice {VOICE}...", flush=True)
    sem = asyncio.Semaphore(CONCURRENCY)
    done = 0
    failed = []
    for i in range(0, len(tasks), 30):
        batch = tasks[i : i + 30]
        results = await asyncio.gather(*(synth_one(sem, k, t) for k, t in batch))
        for k, ok, msg in results:
            done += 1
            if not ok:
                failed.append((k, msg))
        manifest_count = write_manifest()
        print(f"Progress: {done}/{len(tasks)} checked | Valid MP3s: {manifest_count} | Failed: {len(failed)}", flush=True)

    manifest_count = write_manifest()
    print(f"Done. Valid MP3 files in manifest: {manifest_count}/{len(tasks)}", flush=True)
    if failed:
        print(f"Failed ({len(failed)}):", failed[:10], file=sys.stderr, flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(asyncio.run(main()))
