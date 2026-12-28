import subprocess,os
def ext(name,src,t0,dur,crop,speed=1.0,sharp=.6):
    d=f"assets/{name}";os.makedirs(d,exist_ok=True)
    for f in os.listdir(d): os.remove(os.path.join(d,f))
    vf=f"setpts=(PTS-STARTPTS)/{speed},fps=30,crop={crop},scale=1080:810:flags=lanczos,unsharp=5:5:{sharp}"
    subprocess.run(["ffmpeg","-v","error","-y","-ss",str(t0),"-t",str(dur),"-i",src,"-vf",vf,"-q:v","3","-start_number","0",f"{d}/%04d.jpg"],check=True)
    print(name,len(os.listdir(d)))
DV="/home/claude/clips/dvids_1008379.mp4";NA="/home/claude/w/n360.mp4"
def c4k(z,cx,cy):w,h=int(2880/z),int(2160/z);return f"{w}:{h}:{int((3840-w)*cx)}:{int((2160-h)*cy)}"
def cna(z,cx,cy):w,h=int(480/z),int(360/z);return f"{w}:{h}:{int((640-w)*cx)}:{int((360-h)*cy)}"
ext("hook",DV,321.2,2.9,c4k(1.3,.5,.62))
ext("why",DV,290.5,1.4,c4k(1.25,.42,.85))
ext("rec",DV,316.05,4.1,c4k(1.3,.5,.65))
ext("end",DV,325.3,4.8,c4k(1.3,.55,.78))
ext("seat",NA,461.3,3.2,cna(1.05,.5,.5),1.0,.8)
ext("andr",NA,633.3,2.5,cna(1.0,.5,.5),1.0,.8)
ext("fit",NA,467.0,4.2,cna(1.0,.5,.5),1.0,.8)
