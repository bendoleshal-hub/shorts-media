# usage: python3 audio_vo.py <projdir>  (reads cfg.json: quotes {name:[before_sentence, [[file,t0,t1],...], pause]}, gaps {i:sec})
import json,sys,os,subprocess,numpy as np,soundfile as sf
SR=44100;os.chdir(sys.argv[1]);C=json.load(open("cfg.json"))
v=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i","assets/vo.wav","-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout,np.float32)
W=json.load(open("w1.json"));S=[];c=[]
for w in W:
    c.append(w)
    if w["w"][-1] in ".?!": S.append(c);c=[]
QT={int(v_[0]):(k,v_[1],v_[2]) for k,v_ in C["quotes"].items()};gaps={int(k):x for k,x in C["gaps"].items()}
T=.08;words=[];chunks=[];lines=[];qs={}
for i,s in enumerate(S):
    if i in QT:
        n,parts,p=QT[i];T+=.10;qs[n]=[]
        for f,a,b in parts: qs[n].append([round(T,3),f,a,b]);T+=b-a+p
        T+=.22-p
    a=max(0,s[0]["start"]-.03);b=s[-1]["end"]+(.03 if i==0 else .07);x=v[int(a*SR):int(b*SR)].copy();f1,f2=int(.008*SR),int(.03*SR);x[:f1]*=np.linspace(0,1,f1);x[-f2:]*=np.linspace(1,0,f2)
    chunks.append((T,x));lines.append(dict(t0=round(T,3),t1=round(T+b-a,3),text=" ".join(w["w"] for w in s)))
    for w in s: words.append([w["w"],round(T+w["start"]-a,3),round(T+w["end"]-a,3),i])
    T+=b-a+gaps.get(i,.22)
end=T+.7;json.dump(dict(words=words,lines=lines,quotes=qs,end=round(end,3)),open("timing.json","w"))
n=int(end*SR);vo=np.zeros(n,np.float32)
for t,x in chunks:k=int(t*SR);vo[k:k+len(x)]+=x[:n-k]
sf.write("vo_line.wav",vo/np.abs(vo).max()*.9,SR)
for l in lines: print(l["t0"],l["t1"],l["text"])
print(qs,end)
