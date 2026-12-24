import subprocess
R=lambda t:int(round(t*30)); N=1426
P=[(R(13.2),R(15.9),"a"),(R(35.53)-1,R(35.53)+4,"b")]
for a,b,k in P: subprocess.run(["python3","shoot.py","video",f"p{k}.mp4",str(a/30),str(b/30)],stdout=subprocess.DEVNULL)
base=[("seg1.mp4",0,336),("seg2.mp4",336,774),("seg3.mp4",774,1158),("seg4.mp4",1158,N)]+[(f"p{k}.mp4",a,b) for a,b,k in P]
src=[None]*N
for f,a,b in base:
    for i in range(a,min(b,N)): src[i]=(f,i-a)
runs=[]
for s in src:
    if runs and runs[-1][0]==s[0] and runs[-1][2]==s[1]: runs[-1][2]+=1
    else: runs.append([s[0],s[1],s[1]+1])
c=["ffmpeg","-v","error","-y"];f=""
for i,(p,a,b) in enumerate(runs): c+=["-i",p];f+=f"[{i}:v]trim=start_frame={a}:end_frame={b},setpts=PTS-STARTPTS[v{i}];"
n=len(runs);f+="".join(f"[v{i}]" for i in range(n))+f"concat=n={n}:v=1:a=0,format=yuv420p[v]"
c+=["-i","mix.wav","-filter_complex",f,"-map","[v]","-map",f"{n}:a","-r","30","-c:v","libx264","-preset","veryfast","-crf","18","-maxrate","16M","-bufsize","32M","-af","loudnorm=I=-14:TP=-1.5:LRA=11","-ar","44100","-c:a","aac","-b:a","192k","-movflags","+faststart","-shortest","out.mp4"]
subprocess.run(c,check=True);print(runs)
