import subprocess,os
def ext(name,src,t0,dur,crop,speed=1.0,sharp=.6):
    d=f"assets/{name}";os.makedirs(d,exist_ok=True)
    for f in os.listdir(d): os.remove(os.path.join(d,f))
    vf=f"setpts=(PTS-STARTPTS)/{speed},fps=30,crop={crop},scale=1080:810:flags=lanczos,unsharp=5:5:{sharp}"
    subprocess.run(["ffmpeg","-v","error","-y","-ss",str(t0),"-t",str(dur),"-i",src,"-vf",vf,"-q:v","3","-start_number","0",f"{d}/%04d.jpg"],check=True)
    print(name,len(os.listdir(d)))
def c(W,H,z,cx,cy):w,h=int(H*4/3/z),int(H/z);return f"{w}:{h}:{int((W-w)*cx)}:{int((H-h)*cy)}"
D4="/home/claude/clips/dvids_885399.mp4";DY="/home/claude/clips/dvids_874005.mp4";TS="/home/claude/src/tess.mp4"
ext("hook","/home/claude/clips/dvids_874005.mp4",41.9,2.45,c(1920,1080,1.12,.62,.6),.72,.5)
ext("oval1",D4,196.3,2.3,c(3840,2160,1.7,.45,.55),1.0,.5)
ext("story",D4,199.0,5.0,c(3840,2160,1.55,.33,.5),1.0,.5)
ext("champ",D4,204.3,3.4,c(3840,2160,1.55,.33,.5),1.0,.5)
ext("garage",TS,191.2,2.8,"640:480:0:0",1.0,.8)
ext("miller",TS,193.95,3.7,"640:480:0:0",1.0,.8)
