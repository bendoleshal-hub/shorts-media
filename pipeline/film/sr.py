# usage: sr.py in.mp4 start dur x y w h outdir outW outH [blend]
import sys,subprocess,os,torch,numpy as np
import torch.nn as nn, torch.nn.functional as F
from PIL import Image
class Net(nn.Module):
    def __init__(s,nf=64,nc=32,up=4):
        super().__init__(); b=[nn.Conv2d(3,nf,3,1,1),nn.PReLU(nf)]
        for _ in range(nc): b+=[nn.Conv2d(nf,nf,3,1,1),nn.PReLU(nf)]
        b+=[nn.Conv2d(nf,3*up*up,3,1,1)]; s.body=nn.ModuleList(b); s.up=nn.PixelShuffle(up); s.u=up
    def forward(s,x):
        o=x
        for m in s.body: o=m(o)
        return s.up(o)+F.interpolate(x,scale_factor=s.u,mode="nearest")
net=Net(); sd=torch.load(os.path.join(os.path.dirname(os.path.abspath(__file__)),"x4v3.pth"),map_location="cpu"); net.load_state_dict(sd.get("params",sd)); net.eval(); torch.set_num_threads(2)
src,ss,du,x,y,w,h,out,OW,OH=sys.argv[1:11]; bl=float(sys.argv[11]) if len(sys.argv)>11 else .6
w,h,OW,OH=int(w),int(h),int(OW),int(OH); os.makedirs(out,exist_ok=True)
raw=subprocess.run(["ffmpeg","-v","error","-ss",ss,"-t",du,"-i",src,"-vf",f"fps=30,crop={w}:{h}:{x}:{y}","-f","rawvideo","-pix_fmt","rgb24","-"],capture_output=True).stdout
fr=np.frombuffer(raw,np.uint8).reshape(-1,h,w,3); print(len(fr))
with torch.inference_mode():
    for i,f in enumerate(fr):
        t=torch.from_numpy(f.copy()).permute(2,0,1)[None].float()/255
        s=net(t).clamp(0,1)[0].permute(1,2,0).numpy()
        a=Image.fromarray((s*255).astype(np.uint8)).resize((OW,OH),Image.LANCZOS); b=Image.fromarray(f).resize((OW,OH),Image.LANCZOS)
        Image.blend(b,a,bl).save(f"{out}/{i:04d}.jpg",quality=93)
