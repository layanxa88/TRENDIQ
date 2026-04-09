"""
Generate a short bilingual meeting audio (Arabic + English) with two speakers.
Uses edge-tts (Microsoft Azure TTS) — outputs MP3 directly, no ffmpeg needed.
"""

import asyncio
import os
import struct

# edge-tts outputs MP3 natively
import edge_tts

OUTPUT_DIR = os.path.join(os.path.dirname(__file__), "generated_audio")
os.makedirs(OUTPUT_DIR, exist_ok=True)

# ── Script lines ──────────────────────────────────────────────────────
# Speaker 1 = Ahmed  (Arabic male voice)
# Speaker 2 = Sarah  (English female voice)

LINES = [
    {
        "speaker": "Speaker 1",
        "voice": "ar-SA-HamedNeural",       # Arabic male
        "text": "السلام عليكم، يلا نبدأ الميتنق. عندنا كم نقطة مهمة اليوم.",
    },
    {
        "speaker": "Speaker 2",
        "voice": "en-US-JennyNeural",        # English female
        "text": "Hi everyone. Yes, let's start. I have an update on the frontend progress.",
    },
    {
        "speaker": "Speaker 1",
        "voice": "ar-SA-HamedNeural",
        "text": "تمام، تفضلي. وش صار مع الداشبورد الجديد؟",
    },
    {
        "speaker": "Speaker 2",
        "voice": "en-US-JennyNeural",
        "text": "The new dashboard is almost done. I just need to fix the upload feature and add some validation.",
    },
    {
        "speaker": "Speaker 1",
        "voice": "ar-SA-HamedNeural",
        "text": "ممتاز. والباك اند API جاهز already ولا لسا؟",
    },
    {
        "speaker": "Speaker 2",
        "voice": "en-US-JennyNeural",
        "text": "The API endpoint is ready. I tested it yesterday and it's working fine with both file uploads and recording links.",
    },
    {
        "speaker": "Speaker 1",
        "voice": "ar-SA-HamedNeural",
        "text": "حلو. خلاص نخلص اليوم الفيتشر ونسوي deploy بكرة إن شاء الله.",
    },
    {
        "speaker": "Speaker 2",
        "voice": "en-US-JennyNeural",
        "text": "Sounds good. I'll push the final changes tonight. See you tomorrow!",
    },
    {
        "speaker": "Speaker 1",
        "voice": "ar-SA-HamedNeural",
        "text": "تمام، شكرا للجميع. الميتنق خلص.",
    },
]

# A short silence as raw MP3 frames (~500ms of silence)
# We'll generate a tiny silent MP3 segment using edge-tts with a pause
PAUSE_MS = 600


async def generate_line(index: int, line: dict) -> str:
    """Generate a single TTS line and save to a temp file."""
    out_path = os.path.join(OUTPUT_DIR, f"line_{index:02d}.mp3")
    communicate = edge_tts.Communicate(line["text"], line["voice"])
    await communicate.save(out_path)
    return out_path


async def generate_silence(duration_ms: int = 500) -> bytes:
    """Generate a short silent audio using an empty SSML pause."""
    # Use edge-tts with an SSML break; use a neutral voice
    ssml_text = f'<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="en-US"><voice name="en-US-JennyNeural"><break time="{duration_ms}ms"/></voice></speak>'
    
    # Collect audio bytes
    audio_bytes = b""
    communicate = edge_tts.Communicate(f"...", "en-US-JennyNeural")
    # Instead of silence via SSML, just use a very short filler
    # We'll just use a brief gap by not adding anything complex
    # Simple approach: return empty bytes and rely on natural TTS pauses
    return b""


async def main():
    print("🎙️  Generating meeting audio lines...")
    
    line_files = []
    for i, line in enumerate(LINES):
        path = await generate_line(i, line)
        line_files.append(path)
        print(f"  ✅ Line {i+1}/{len(LINES)}: {line['speaker']} — done")
    
    # Concatenate all MP3 files
    print("\n🔗 Concatenating audio...")
    final_path = os.path.join(OUTPUT_DIR, "meeting_recording.mp3")
    
    with open(final_path, "wb") as outfile:
        for i, fpath in enumerate(line_files):
            with open(fpath, "rb") as infile:
                outfile.write(infile.read())
    
    # Clean up individual line files
    for fpath in line_files:
        os.remove(fpath)
    
    file_size = os.path.getsize(final_path) / 1024
    print(f"\n✅ Meeting audio generated!")
    print(f"📁 File: {final_path}")
    print(f"📦 Size: {file_size:.1f} KB")
    
    # Print transcript
    print("\n" + "=" * 60)
    print("📝 TRANSCRIPT")
    print("=" * 60)
    for line in LINES:
        print(f"\n{line['speaker']}:")
        print(f"  {line['text']}")
    
    print("\n" + "=" * 60)
    print("🏷️  SPEAKER MAPPING")
    print("=" * 60)
    print("- Speaker 1: Unknown (Arabic male)")
    print("- Speaker 2: Unknown (English female)")
    print("=" * 60)


if __name__ == "__main__":
    asyncio.run(main())
