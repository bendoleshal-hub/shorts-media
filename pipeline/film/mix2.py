# usage: python3 mix.py <projdir> <music_seed> <sfx spec json>
# sfx spec: list of [kind, word, nth, offset, gain]  kinds: rumble, splash, clunk, click, thud, whoosh
import sys,os,json,subprocess,numpy as np,soundfile as sf
sys.path.insert(0,"/home/claude/shorts-media/pipeline");from engine import make_music
from scipy.signal import butter,sosfilt
os.chdir(sys.argv[1]);seed=int(sys.argv[2]);SFX=json.loads(sys.argv[3])
SR=44100;TM=json.load(open("timing.json"));END=TM["end"];n=int(END*SR);L=TM["lines"]
def load(f,ss=0,d=None,af=None):
    c=["ffmpeg","-v","error","-ss",str(ss)]+(["-t",str(d)] if d else [])+["-i",f,"-ac","1","-ar",str(SR)]+(["-af",af] if af else [])+["-f","f32le","-"]
    return np.frombuffer(subprocess.run(c,capture_output=True).stdout,np.float32).copy()
def put(dst,x,at,g=1.,fi=.01,fo=.05):
    x=x.copy()*g;a,b=max(1,int(fi*SR)),max(1,int(fo*SR));x[:a]*=np.linspace(0,1,a);x[-b:]*=np.linspace(1,0,b);k=int(at*SR);m=min(len(x),n-k);dst[k:k+m]+=x[:m]
rms=lambda x:np.sqrt(np.mean(x**2)+1e-12)
def w(s,k=0): return [x for x in TM["words"] if x[0].lower().strip(".,?!'")==s][k][1]
vo=load("vo_line.wav");vo=np.pad(vo,(0,max(0,n-len(vo))))[:n];vo*=.13/rms(vo[np.abs(vo)>.01]);voice=vo.copy()
qa=[load(f,a,b-a,"highpass=f=90,lowpass=f=9000") for q in TM["quotes"].values() for _,f,a,b in q]
allq=np.concatenate(qa) if qa else np.ones(10);gq=.15/rms(allq[np.abs(allq)>.1*np.abs(allq).max()])
qwin=[]
for q in TM["quotes"].values():
    for at,f,a,b in q: put(voice,load(f,a,b-a,"highpass=f=90,lowpass=f=9000"),at,gq,.02,.06);qwin.append((at,at+b-a))
act=(np.convolve((np.abs(voice)>.02).astype(float),np.ones(6000)/6000,"same")>.05).astype(float)
mus=np.asarray(make_music(END,seed,[l["t0"] for l in L[1:]],act),float);mus=mus[:n] if len(mus)>=n else np.pad(mus,(0,n-len(mus)));mus/=np.abs(mus).max()
t=np.arange(n)/SR;env=np.ones(n)
for a,b in qwin: env[(t>=a-.15)&(t<b+.1)]=.35
env=np.convolve(env,np.hanning(int(.2*SR))/np.hanning(int(.2*SR)).sum(),"same");sfx=np.zeros(n);R=np.random.default_rng(seed)
def bp(x,lo,hi): return sosfilt(butter(2,[lo,hi],btype="band",fs=SR,output="sos"),x)
def noise(d): return R.standard_normal(int(d*SR))
for kind,word,nth,off,g in SFX:
    at=(w(word,nth) if isinstance(word,str) else word)+off
    if kind=="rumble": x=bp(noise(2.6),40,400);x*=np.minimum(1,np.arange(len(x))/(.3*SR))*np.exp(-np.arange(len(x))/SR*.6);put(sfx,x/np.abs(x).max(),at,g,.05,.4)
    if kind=="splash": x=bp(noise(1.6),300,6000);e=np.exp(-np.arange(len(x))/SR*2.2);x*=e;put(sfx,x/np.abs(x).max(),at,g,.005,.3)
    if kind=="whoosh": x=bp(noise(.7),200,3000);x*=np.sin(np.linspace(0,np.pi,len(x)))**2;put(sfx,x/np.abs(x).max(),at,g,.01,.1)
    if kind in("clunk","thud"):
        f=90 if kind=="thud" else 160;k=np.arange(int(.25*SR))/SR;x=(np.sin(2*np.pi*f*k)+.5*np.sin(2*np.pi*f*2.6*k))*np.exp(-k*(18 if kind=="thud" else 30))+.3*bp(noise(.25),800,5000)*np.exp(-k*40);put(sfx,x,at,g,.002,.03)
    if kind=="click": k=np.arange(int(.06*SR))/SR;x=bp(noise(.06),2000,8000)*np.exp(-k*90);put(sfx,x/np.abs(x).max(),at,g,.001,.01)
duck=1-.4*np.clip(np.convolve(act,np.ones(4410)/4410,"same"),0,1)
mix=voice+mus*env*duck*.16+sfx*.5;fo=int(.4*SR);mix[-fo:]*=np.linspace(1,0,fo);mix=np.tanh(mix*1.1)/1.1;mix/=np.abs(mix).max()*1.06
sf.write("mix.wav",np.stack([mix,mix],1),SR);print("ok",END,[round(a,2) for a,b in qwin])
