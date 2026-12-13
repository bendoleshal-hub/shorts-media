#!/usr/bin/env bash
# Fallback natural voice (only when ElevenLabs is unavailable): Chatterbox in its own venv. Takes a few minutes.
set -e
V=/home/claude/cbx
[ -x $V/bin/python ] || python3 -m venv $V
$V/bin/pip install -q "torch==2.6.0" "torchaudio==2.6.0" --index-url https://download.pytorch.org/whl/cpu >/dev/null 2>&1
$V/bin/pip install -q --no-deps chatterbox-tts==0.1.7 >/dev/null 2>&1
$V/bin/pip install -q "numpy>=2" librosa==0.11.0 s3tokenizer transformers==5.2.0 diffusers==0.29.0 "resemble-perth>=1.0.0" \
  conformer==0.3.2 safetensors==0.5.3 pyloudnorm omegaconf soundfile huggingface_hub scipy >/dev/null 2>&1
$V/bin/python -c "from chatterbox.tts import ChatterboxTTS" && echo "chatterbox ok"
