#!/usr/bin/env python3
"""K01 蘑菇森林试音：旁白 3 个候选（中英都念）、Momo 3 个候选，每句统一到 -15 LUFS。

  source ~/.zshrc; python3 k01_voices.py            # → out/k01/voices/<角色>_<编号>_<句>.mp3 + voices.json
  python3 k01_voices.py --force                      # 重新生成

用账号里现成的音色（不新建、不占音色位）。治愈系睡前感：旁白用 multilingual_v2 放慢语速、稳一点；
Momo 用 eleven_v3，靠音色本身的软萌，不加语气标签。音频不进仓库（out/ 已忽略）。
"""
import argparse, json, os, subprocess, sys, urllib.request

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = os.path.join(ROOT, "out", "k01", "voices")
FFMPEG = os.environ.get("FFMPEG", "/Users/chenhao/Downloads/Anaconda3/anaconda3/envs/sbv-ffmpeg/bin/ffmpeg")
LUFS = -15

NARR_LINES = [  # (编号, 英文, 中文, 镜头)
    ("n1", "The little forest is sleepy.", "小森林要睡觉啦。", "f1b"),
    ("n2", "Oh! A little friend.", "哎呀，有个小伙伴。", "f4"),
    ("n3", "One hat. Two friends.", "一顶帽子，两个好朋友。", "f6"),
    ("n4", "Warm and cozy.", "暖暖的，好舒服。", "f7b"),
    ("n5", "Good night.", "晚安。", "f8b"),
]
MOMO_LINES = [("m1", "Hello, rain!", "你好呀，雨！", "f3"), ("m2", "Share my hat!", "我的帽子借你！", "f5")]

NARR_MODEL = {"model_id": "eleven_multilingual_v2",
              "voice_settings": {"stability": 0.6, "similarity_boost": 0.75, "style": 0.15, "speed": 0.85}}
MOMO_MODEL = {"model_id": "eleven_v3", "voice_settings": {"stability": 0.5, "similarity_boost": 0.75}}

CANDIDATES = {
    "narrator": [
        ("bIQlQ61Q7WgbyZAL7IWj", "Faith", "轻柔气声，冥想/ASMR 感"),
        ("juBxruQqF2lTwAptoNSg", "Ashley", "年轻妈妈，平静柔和、偏低"),
        ("YxbjaPemDJV2xlfvkiIG", "Yun Elegant", "中文母语女声，温柔松弛，中文旁白最地道"),
    ],
    "momo": [
        ("Pt5YrLNyu6d2s3s4CVMg", "Lily", "软、奶，小动物感"),
        ("vGQNBgLaiM3EdZtxIiuY", "Kawaii Aerisita", "m06 用过，可爱、亮一点"),
        ("bA58y3FqVI6b6gTNh0oT", "Kavya", "天真、安静，最不吵"),
    ],
}


def tts(voice, text, body, path):
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{voice}?output_format=mp3_44100_128",
        data=json.dumps(dict(body, text=text)).encode(),
        headers={"xi-api-key": os.environ["ELEVENLABS_API_KEY"], "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=120) as r:
        open(path, "wb").write(r.read())


def level(src, dst):
    """短句 loudnorm 不准：先量整句响度，直接加增益到 -15 LUFS（峰值超了再压一点），前后各留 0.15 秒静音。"""
    gain = LUFS - measure(src)
    af = f"volume={gain:.2f}dB,alimiter=limit=0.89:level=false,adelay=150:all=1,apad=pad_dur=0.15"
    subprocess.run([FFMPEG, "-hide_banner", "-loglevel", "error", "-y", "-i", src, "-af", af, "-ar", "44100",
                    "-b:a", "128k", dst], check=True)
    for _ in range(2):  # 限幅后会掉一点，再补一次
        d = LUFS - measure(dst)
        if abs(d) <= 0.5:
            break
        tmp = dst + ".tmp.mp3"
        subprocess.run([FFMPEG, "-hide_banner", "-loglevel", "error", "-y", "-i", dst, "-af",
                        f"volume={d:.2f}dB,alimiter=limit=0.89:level=false", "-b:a", "128k", tmp], check=True)
        os.replace(tmp, dst)


def measure(path):
    m = subprocess.run([FFMPEG, "-hide_banner", "-i", path, "-af", "ebur128", "-f", "null", "-"],
                       capture_output=True, text=True).stderr
    tail = m[m.rindex("Summary:"):]
    return float(tail.split("I:")[1].split("LUFS")[0])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--force", action="store_true")
    a = ap.parse_args()
    if not os.environ.get("ELEVENLABS_API_KEY"):
        sys.exit("先 source ~/.zshrc（ELEVENLABS_API_KEY）")
    os.makedirs(os.path.join(OUT, "raw"), exist_ok=True)
    manifest = []
    for role, cands in CANDIDATES.items():
        for i, (voice, name, note) in enumerate(cands, 1):
            jobs = []
            if role == "narrator":
                for k, en, zh, shot in NARR_LINES:
                    jobs += [(f"{k}_en", en, shot), (f"{k}_zh", zh, shot)]
                body = NARR_MODEL
            else:
                jobs = [(k, en, shot) for k, en, zh, shot in MOMO_LINES]
                body = MOMO_MODEL
            for key, text, shot in jobs:
                fn = f"{role}_{i}_{key}.mp3"
                raw, dst = os.path.join(OUT, "raw", fn), os.path.join(OUT, fn)
                if a.force or not os.path.exists(raw):
                    for t in range(3):
                        try:
                            tts(voice, text, body, raw)
                            break
                        except Exception as e:  # 网络偶尔断，重试
                            print(f"  … {fn} 第 {t + 1} 次失败：{e}")
                    else:
                        continue
                level(raw, dst)
                lufs = measure(dst)
                print(f"  ✓ {fn}  {lufs:.1f} LUFS  {text}")
                manifest.append({"role": role, "n": i, "voice": voice, "name": name, "note": note,
                                 "key": key, "text": text, "shot": shot, "file": fn, "lufs": round(lufs, 1)})
    json.dump(manifest, open(os.path.join(OUT, "voices.json"), "w"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
