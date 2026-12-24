import json,subprocess,numpy as np,soundfile as sf
SR=44100
v=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i","vo.wav","-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout,np.float32)
W=json.load(open("w1.json")); S=[];c=[]
for w in W:
    c.append(w)
    if w["w"][-1] in ".?!": S.append(c);c=[]
# quotes from the interview: (sentence index they come before, name, list of (source t0,t1), pause between parts)
QT={2:("q1",[(75.95,78.93),(79.46,84.52)],.10),9:("q2",[(96.13,99.13)],0)}
gaps={0:.06,1:.16,2:.24,3:.14,4:.34,5:.34,6:.30,7:.34,8:.18,9:.20,10:.30,11:.16,12:.16,13:0}
T=.08;words=[];chunks=[];lines=[];qs={}
for i,s in enumerate(S):
    if i in QT:
        n,parts,p=QT[i]; T+=.04; qs[n]=[]
        for a,b in parts: qs[n].append([round(T,3),a,b]); T+=b-a+p
        T+=.16-p
    a=max(0,s[0]["start"]-.03);b=s[-1]["end"]+(.02 if i==0 else .06);x=v[int(a*SR):int(b*SR)].copy();f1,f2=int(.008*SR),int(.03*SR);x[:f1]*=np.linspace(0,1,f1);x[-f2:]*=np.linspace(1,0,f2)
    chunks.append((T,x));lines.append(dict(t0=round(T,3),t1=round(T+b-a,3),text=" ".join(w["w"] for w in s)))
    for w in s: words.append([w["w"],round(T+w["start"]-a,3),round(T+w["end"]-a,3),i])
    T+=b-a+gaps[i]
end=T+.65;json.dump(dict(words=words,lines=lines,quotes=qs,end=round(end,3)),open("timing.json","w"))
n=int(end*SR);vo=np.zeros(n,np.float32)
for t,x in chunks:k=int(t*SR);vo[k:k+len(x)]+=x[:n-k]
sf.write("vo_line.wav",vo/np.abs(vo).max()*.9,SR)
for l in lines: print(l)
print(qs,end)
