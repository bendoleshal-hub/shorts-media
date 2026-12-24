import sys,json,subprocess,numpy as np,soundfile as sf
from scipy.signal import butter,sosfiltfilt
sys.path.insert(0,"/home/claude/shorts-media/pipeline"); from engine import make_music
SR=44100;TM=json.load(open("timing.json"));END=TM["end"];n=int(END*SR);t=np.arange(n)/SR;L=TM["lines"]
def load(f,ss=0,d=None,af=None):
    c=["ffmpeg","-v","error","-ss",str(ss)]+(["-t",str(d)] if d else [])+["-i",f,"-ac","1","-ar",str(SR)]+(["-af",af] if af else [])+["-f","f32le","-"]
    return np.frombuffer(subprocess.run(c,capture_output=True).stdout,np.float32).copy()
def put(dst,x,at,g=1.,fi=.01,fo=.05):
    x=x.copy()*g;a,b=int(fi*SR),int(fo*SR);x[:a]*=np.linspace(0,1,a);x[-b:]*=np.linspace(1,0,b);k=int(at*SR);m=min(len(x),n-k);dst[k:k+m]+=x[:m]
rms=lambda x:np.sqrt(np.mean(x**2)+1e-12)
w=lambda s,k=0:[x for x in TM["words"] if x[0].lower().strip(".,?!'")==s][k][1]
vo=load("vo_line.wav");vo=np.pad(vo,(0,max(0,n-len(vo))))[:n];vo*=.13/rms(vo[np.abs(vo)>.01]);voice=vo.copy()
allq=np.concatenate([load("../sep/htdemucs/int/vocals.wav",a-72,b-a) for q in TM["quotes"].values() for _,a,b in q]);gq=.145/rms(allq[np.abs(allq)>.1*np.abs(allq).max()])
for q in TM["quotes"].values():
    for at,a,b in q: put(voice,load("../sep/htdemucs/int/vocals.wav",a-72,b-a,"highpass=f=80"),at,gq,.015,.05)
act=(np.convolve((np.abs(voice)>.02).astype(float),np.ones(6000)/6000,"same")>.05).astype(float)
mus=np.asarray(make_music(END,41,[l["t0"] for l in L[1:]],act),float);mus=mus[:n] if len(mus)>=n else np.pad(mus,(0,n-len(mus)));mus/=np.abs(mus).max()
env=np.ones(n)
def seg(a,b,g): env[(t>=a)&(t<b)]=g
q1=TM["quotes"]["q1"];q2=TM["quotes"]["q2"];seg(q1[0][0]-.1,q1[1][0]+5.1,.45);seg(q2[0][0]-.1,q2[0][0]+3.0,.45);seg(w("stays")-.1,w("stays")+1.0,.1)
env=np.convolve(env,np.hanning(int(.18*SR))/np.hanning(int(.18*SR)).sum(),"same");sfx=np.zeros(n)
def tone(at,g,f0,f1,d,dec,h=(1,)):
    x=np.arange(int(d*SR))/SR;ph=2*np.pi*np.cumsum(f0+(f1-f0)*x/d)/SR;put(sfx,sum(a*np.sin((i+1)*ph) for i,a in enumerate(h))*np.exp(-x*dec),at,g,.003,.03)
def knock(at,g=.35,f=190):
    x=np.arange(int(.16*SR))/SR;put(sfx,(np.sin(2*np.pi*f*x)+.5*np.sin(2*np.pi*f*2.3*x))*np.exp(-x*32),at,g,.002,.02)
def boing(at,g=.3,f=210):
    x=np.arange(int(.7*SR))/SR;ph=2*np.pi*np.cumsum(f*(1+.35*np.exp(-x*5)*np.cos(2*np.pi*15*x)))/SR;put(sfx,(np.sin(ph)+.4*np.sin(2*ph)+.15*np.sin(3*ph))*np.exp(-x*6),at,g,.004,.1)
hs=w("hundreds")
for i in range(16): tone(hs-.25+i*.085,.07,700+i*55,740+i*55,.07,45)          # springs popping in
hit=w("far")+.05;knock(hit,.7,75);knock(hit+.03,.4,130)
tone(w("stays")+.05,.18,190,110,.45,7,(1,.3))
boing(w("remembers")+.02,.38,240)
tone(w("bend")+.1,.10,220,330,1.9,.6,(1,.3));boing(w("snap")+.02,.45,280)
tone(w("stretch"),.09,200,420,1.6,.5,(1,.3));boing(w("recover")+.02,.3,300)
O=L[11]["t0"]
for i,k in enumerate((11,12,13)): knock(L[k]["t0"]+.02,.32,110+18*i)
duck=1-.35*np.clip(np.convolve(act,np.ones(4410)/4410,"same"),0,1)
mix=voice+mus*env*duck*.17+sfx*.5;fo=int(.35*SR);mix[-fo:]*=np.linspace(1,0,fo);mix=np.tanh(mix*1.15)/1.15;mix/=np.abs(mix).max()*1.06
sf.write("mix.wav",np.stack([mix,mix],1),SR)
db=lambda a,b:round(20*np.log10(rms(mix[int(a*SR):int(b*SR)])),1);print("vo",db(11.3,15.7),"q1",db(3.0,11.1),"q2",db(35.6,38.6),"atoms",db(26,31))
