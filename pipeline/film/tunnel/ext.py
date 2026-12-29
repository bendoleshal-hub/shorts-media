import subprocess,os,sys
def ext(name,src,t0,dur,crop,speed=1.0,sharp=.6):
    d=f"assets/{name}";os.makedirs(d,exist_ok=True)
    for f in os.listdir(d): os.remove(os.path.join(d,f))
    vf=f"setpts=(PTS-STARTPTS)/{speed},fps=30,crop={crop},scale=1080:810:flags=lanczos,unsharp=5:5:{sharp}"
    subprocess.run(["ffmpeg","-v","error","-y","-ss",str(t0),"-t",str(dur),"-i",src,"-vf",vf,"-q:v","3","-start_number","0",f"{d}/%04d.jpg"],check=True)
    print(name,len(os.listdir(d)))
def c(W,H,z,cx,cy):w,h=int(H*4/3/z),int(H/z);return f"{w}:{h}:{int((W-w)*cx)}:{int((H-h)*cy)}"
ext("hook","/home/claude/clips/dvids_874005.mp4",41.9,2.45,c(1920,1080,1.12,.62,.6),.72,.5)
ext("end","/home/claude/clips/dvids_885399.mp4",198.8,4.8,c(3840,2160,1.55,.33,.5),1.0,.5)
