import subprocess,os
def ext(name,src,t0,dur,zoom=1.0,cx=.5,cy=.5,speed=1.0):
    d=f"assets/{name}";os.makedirs(d,exist_ok=True)
    for f in os.listdir(d): os.remove(os.path.join(d,f))
    vf=(f"setpts=(PTS-STARTPTS)/{speed},fps=30,crop=w='ih*4/3/{zoom}':h='ih/{zoom}':x='(iw-ow)*{cx}':y='(ih-oh)*{cy}',scale=1080:810:flags=lanczos,unsharp=5:5:0.6,eq=saturation=1.06:contrast=1.03")
    subprocess.run(["ffmpeg","-v","error","-y","-ss",str(t0),"-t",str(dur),"-i",src,"-vf",vf,"-q:v","3","-start_number","0",f"{d}/%04d.jpg"],check=True)
    print(name,len(os.listdir(d)))
C="/home/claude/clips/"
ext("hook",C+"dvids_720750.mp4",47.35,3.3,1.12,.4,.5)
ext("tire",C+"dvids_720750.mp4",5.75,0.85,1.0,.25,.5,.55)
ext("nhra",C+"dvids_720750.mp4",50.4,3.9,1.0,.4,.5)
ext("launch",C+"dvids_314698.mp4",103.0,2.4,1.15,.45,.7)
ext("burn",C+"dvids_314698.mp4",120.6,1.9,1.05,.5,.6)
ext("pass",C+"dvids_314698.mp4",107.7,2.6,1.3,.3,.85)
ext("qa",C+"dvids_314698.mp4",75.2,2.9,1.0,.5,.5)
ext("qb",C+"dvids_314698.mp4",80.5,2.5,1.0,.5,.5)
