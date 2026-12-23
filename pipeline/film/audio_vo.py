import json,subprocess,numpy as np,soundfile as sf
SR=44100
def load(f,ss=None,t=None,af=None):
    c=["ffmpeg","-v","error"]+(["-ss",str(ss)] if ss is not None else [])+(["-t",str(t)] if t else [])+["-i",f,"-ac","1","-ar",str(SR)]+(["-af",af] if af else [])+["-f","f32le","-"]
    return np.frombuffer(subprocess.run(c,capture_output=True).stdout,np.float32).copy()
v1,v2=load("assets/vo.wav"),load("assets/vo2.wav")
W1=json.load(open("w1.json")); W2=json.load(open("w2.json"))
def sent(ws):
    out=[];cur=[]
    for w in ws:
        cur.append(w)
        if w["w"][-1] in ".?!": out.append(cur);cur=[]
    return out
S1,S2=sent(W1),sent(W2)
# order: s1[0..1], v2 both, s1[4..] ; s1[2],[3] replaced
seq=[("a",s) for s in S1[:2]]+[("b",s) for s in S2]+[("a",s) for s in S1[4:] if s[0]["w"]!="Here's"]
gaps={0:.12,1:.28,2:.16,3:.26,4:.3,5:.2,6:.38,7:.16,8:.32,9:.16,10:.34,11:.3,12:.2,13:.28,14:.0}
T=.10; words=[]; chunks=[]; lines=[]
for i,(src,s) in enumerate(seq):
    v=v1 if src=="a" else v2; a=max(0,s[0]["start"]-.03); b=s[-1]["end"]+.06
    x=v[int(a*SR):int(b*SR)].copy(); f1,f2=int(.01*SR),int(.04*SR); x[:f1]*=np.linspace(0,1,f1); x[-f2:]*=np.linspace(1,0,f2)
    if s[0]["w"]=="Not": # Tony goes in front of the last line
        T+=.12; tq=T; tony=load("sep_tony.wav") if False else None; T+=3.12; T+=.16
    chunks.append((T,x)); lines.append(dict(t0=round(T,3),t1=round(T+b-a,3),text=" ".join(w["w"] for w in s)))
    for w in s: words.append([w["w"],round(T+w["start"]-a,3),round(T+w["end"]-a,3),i])
    T+=b-a+gaps.get(i,.2)
end=T+.75
json.dump(dict(words=words,lines=lines,tony=round(tq,3),end=round(end,3)),open("timing.json","w"),indent=0)
n=int(end*SR); vo=np.zeros(n,np.float32)
for t,x in chunks: k=int(t*SR); vo[k:k+len(x)]+=x[:n-k]
sf.write("vo_line.wav",vo/np.abs(vo).max()*.9,SR)
for l in lines: print(l)
print("tony",tq,"end",end)
