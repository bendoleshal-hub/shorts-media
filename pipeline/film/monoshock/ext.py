import sys,subprocess,os
def ext(name,t0,dur,speed=1.0,cx=.5,zoom=1.0,cy=.5,src="/home/claude/work/dl/yoder.mp4"):
    d=f"assets/{name}";os.makedirs(d,exist_ok=True)
    for f in os.listdir(d): os.remove(os.path.join(d,f))
    vf=(f"setpts=(PTS-STARTPTS)/{speed},fps=30,crop=w='ih*4/3/{zoom}':h='ih/{zoom}':x='(iw-ow)*{cx}':y='(ih-oh)*{cy}',scale=1080:810:flags=lanczos,unsharp=5:5:0.5")
    subprocess.run(["ffmpeg","-v","error","-y","-ss",str(t0),"-t",str(dur),"-i",src,"-vf",vf,"-q:v","2","-start_number","0",f"{d}/%04d.jpg"],check=True)
    print(name,len(os.listdir(d)))
ext("hook",0.95,3.45,.95)
ext("quote",8.85,4.45,1.0)
ext("ride1",17.9,2.75,.8)
ext("ride2",30.35,1.95,.56)
