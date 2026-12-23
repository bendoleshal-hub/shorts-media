import sys,subprocess,numpy as np
from faster_whisper import WhisperModel
m=WhisperModel("small.en",device="cpu",compute_type="int8")
f,ss,t=sys.argv[1],sys.argv[2],sys.argv[3]
raw=subprocess.run(["ffmpeg","-v","error","-ss",ss,"-t",t,"-i",f,"-ac","1","-ar","16000","-f","f32le","-"],capture_output=True).stdout
segs,_=m.transcribe(np.frombuffer(raw,np.float32),word_timestamps=True)
for s in segs:
    for w in s.words: print(round(float(ss)+w.start,2),round(float(ss)+w.end,2),w.word)
