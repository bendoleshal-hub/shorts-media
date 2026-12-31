import subprocess,os,sys
def ext(name,src,t0,dur,zoom=1.0,cx=.5,cy=.5,speed=1.0):
    d=f"assets/{name}";os.makedirs(d,exist_ok=True)
    for f in os.listdir(d): os.remove(os.path.join(d,f))
    vf=(f"setpts=(PTS-STARTPTS)/{speed},fps=30,crop=w='ih*4/3/{zoom}':h='ih/{zoom}':x='(iw-ow)*{cx}':y='(ih-oh)*{cy}',scale=1080:810:flags=lanczos,unsharp=5:5:0.6,eq=saturation=1.06:contrast=1.03")
    subprocess.run(["ffmpeg","-v","error","-y","-ss",str(t0),"-t",str(dur),"-i",src,"-vf",vf,"-q:v","3","-start_number","0",f"{d}/%04d.jpg"],check=True)
    print(name,len(os.listdir(d)))
C="/home/claude/clips/";NC="/home/claude/work/src/nc.mp4"
ext("hook",C+"dvids_885399.mp4",196.0,3.4,1.33,.45,1.0)
ext("race",C+"dvids_874005.mp4",41.9,2.5,1.0,.5,.5)
ext("end",C+"dvids_885399.mp4",202.4,4.5,1.33,.45,1.0)
ext("borl",NC,73.85,3.4,1.0)
ext("screen",NC,79.0,3.4,1.0)
ext("horse",C+"dvids_989890.mp4",477.4,4.9,1.0,.5,.5)
