import sys,subprocess,os
# name src start dur [speed] [cropx(0-1 centre)] [zoom]  -> assets/name/0000.jpg 1080x810 (4:3 panel)
def ext(proj,name,src,t0,dur,speed=1.0,cx=.5,zoom=1.0,cy=.5):
    d=f"{proj}/assets/{name}";os.makedirs(d,exist_ok=True)
    for f in os.listdir(d): os.remove(os.path.join(d,f))
    vf=(f"setpts=(PTS-STARTPTS)/{speed},fps=30,crop=w='ih*4/3/{zoom}':h='ih/{zoom}':x='(iw-ow)*{cx}':y='(ih-oh)*{cy}',scale=1080:810:flags=lanczos,unsharp=5:5:0.6")
    subprocess.run(["ffmpeg","-v","error","-y","-ss",str(t0),"-t",str(dur),"-i",f"/home/claude/clips/dvids_{src}.mp4","-vf",vf,"-q:v","3","-start_number","0",f"{d}/%04d.jpg"],check=True)
    print(name,len(os.listdir(d)))
S=[("seatbelt","sled1",840517,59.1,2.5),("seatbelt","sledrun",840517,67.9,1.5),("seatbelt","spray",840517,70.0,2.2),("seatbelt","face",840517,74.5,3.4),
   ("seatbelt","crash1",840517,95.75,1.0),("seatbelt","crash2",840517,96.85,3.1),("seatbelt","crash3",840517,100.05,3.1),("seatbelt","buckle",840517,187.0,2.6),
   ("seatbelt","lbj1",840517,155.5,2.0),("seatbelt","lbj2",840517,162.0,2.6),("seatbelt","act",840517,167.5,1.6),("seatbelt","duford",834398,73.22,4.4),
   ("hans","cockpit",720750,45.22,1.95,.72),("hans","schu",284624,192.5,7.6),("hans","crew",720750,37.8,2.2),("hans","nascar",885399,196.0,4.4,1,.5,1.6,.62),("hans","burnout",720750,47.3,2.9)]
for s in S: ext(*s)
