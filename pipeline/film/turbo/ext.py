import subprocess,os
def ext(name,t0,dur,zoom=1.0,cx=.5,cy=.5,speed=1.0):
    d=f"assets/{name}";os.makedirs(d,exist_ok=True)
    for f in os.listdir(d): os.remove(os.path.join(d,f))
    vf=(f"setpts=(PTS-STARTPTS)/{speed},fps=30,crop=w='ih*4/3/{zoom}':h='ih/{zoom}':x='(iw-ow)*{cx}':y='(ih-oh)*{cy}',scale=1080:810:flags=lanczos,unsharp=5:5:0.7,eq=saturation=1.08:contrast=1.04")
    subprocess.run(["ffmpeg","-v","error","-y","-ss",str(t0),"-t",str(dur),"-i","/home/claude/clips/dvids_314698.mp4","-vf",vf,"-q:v","3","-start_number","0",f"{d}/%04d.jpg"],check=True)
    print(name,len(os.listdir(d)))
ext("burn",120.8,1.7,1.15,.45,.5)
ext("launch",103.0,4.7,1.1,.6,.6)
ext("pass",107.7,5.6,1.3,.3,.85)
