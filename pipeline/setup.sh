#!/usr/bin/env bash
# One-time per session: install deps and the local voice model.
set -e
pip install --break-system-packages -q kokoro-onnx soundfile numpy pillow >/dev/null 2>&1 || pip install --break-system-packages kokoro-onnx soundfile numpy pillow
D=${TTS_MODEL_DIR:-/home/claude/tts}; mkdir -p "$D"
[ -s "$D/voices-v1.0.bin" ] || curl -sSL -o "$D/voices-v1.0.bin" https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
[ -s "$D/kokoro-v1.0.onnx" ] || curl -sSL -o "$D/kokoro-v1.0.onnx" https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
which ffmpeg >/dev/null && fc-list | grep -q Poppins-Bold && fc-list | grep -qi NotoColorEmoji && echo "setup ok"
