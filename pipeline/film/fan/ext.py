import subprocess,os
def ext(name,src,t0,dur,crop,speed=1.0,sharp=.6):
    d=f"assets/{name}";os.makedirs(d,exist_ok=True)
    for f in os.listdir(d): os.remove(os.path.join(d,f))
    vf=f"setpts=(PTS-STARTPTS)/{speed},fps=30,crop={crop},scale=1080:810:flags=lanczos,unsharp=5:5:{sharp}"
    subprocess.run(["ffmpeg","-v","error","-y","-ss",str(t0),"-t",str(dur),"-i",src,"-vf",vf,"-q:v","3","-start_number","0",f"{d}/%04d.jpg"],check=True)
    print(name,len(os.listdir(d)))
DV="/home/claude/clips/dvids_1008379.mp4";NA="/home/claude/work/src/indy.mp4"
# 4K 3840x2160: 4:3 crop of zoom z -> w=2880/z h=2160/z
def c4k(z,cx,cy):w,h=int(2880/z),int(2160/z);return f"{w}:{h}:{int((3840-w)*cx)}:{int((2160-h)*cy)}"
#ext("hook",DV,316.3,4.0,c4k(1.3,.5,.62))
#ext("pit",DV,289.9,1.9,c4k(1.25,.42,.85))
#ext("end",DV,325.2,4.3,c4k(1.3,.55,.78))
#ext("mct1",NA,29.8,3.4,"451:338:95:82",1.0,.9)
ext("mct2",NA,105.82,1.9,"327:245:300:105",1.0,.9)
