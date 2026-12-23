import sys,json,subprocess,numpy as np,soundfile as sf
sys.path.insert(0,"/home/claude/shorts-media/pipeline"); from engine import make_music
SR=44100; TM=json.load(open("timing.json")); END=TM["end"]; n=int(END*SR); t=np.arange(n)/SR
def load(f,ss=0,d=None,af=None):
    c=["ffmpeg","-v","error","-ss",str(ss)]+(["-t",str(d)] if d else [])+["-i",f,"-ac","1","-ar",str(SR)]+(["-af",af] if af else [])+["-f","f32le","-"]
    return np.frombuffer(subprocess.run(c,capture_output=True).stdout,np.float32).copy()
def put(dst,x,at,g=1.0,fi=.01,fo=.05):
    x=x.copy()*g; a,b=int(fi*SR),int(fo*SR); x[:a]*=np.linspace(0,1,a); x[-b:]*=np.linspace(1,0,b); k=int(at*SR); m=min(len(x),n-k); dst[k:k+m]+=x[:m]
rms=lambda x: np.sqrt(np.mean(x**2)+1e-12)
w=lambda s,k=0:[x for x in TM["words"] if x[0].lower().strip(".,?!'")==s][k][1]
L=TM["lines"]
vo=load("vo_line.wav"); vo=np.pad(vo,(0,max(0,n-len(vo))))[:n]; vo/=rms(vo[np.abs(vo)>.01])/ .13
# Tony: cleaned voice + a little of the real pit noise. quote = 175.50-178.62 s in the source, the file starts at 174
q0,qd=1.50,3.06
tv=load("../sep/htdemucs/tony/vocals.wav",q0,qd,"highpass=f=90,equalizer=f=3200:t=q:w=1:g=3"); tr=load("../tony.wav",q0,qd)
tv/=rms(tv[np.abs(tv)>.1*np.abs(tv).max()])/.17; tr/=rms(tr)/.05
voice=vo.copy(); put(voice,tv,TM["tony"]); amb=np.zeros(n); put(amb,tr,TM["tony"]-.05,.55,.08,.15)
# music: original generator
act=(np.convolve((np.abs(voice)>.02).astype(float),np.ones(6000)/6000,"same")>.05).astype(float)
mus=make_music(END,23,[l["t0"] for l in L[1:]],act); mus=np.asarray(mus,dtype=float); mus=mus[:n] if len(mus)>=n else np.pad(mus,(0,n-len(mus))); mus/=np.abs(mus).max()
env=np.ones(n)
def seg(a,b,g,r=.12):
    m=(t>=a)&(t<b); env[m]=g
seg(0,L[1]["t0"]-.05,.35); seg(w("flopped")-.15,w("flopped")+.75,.0); seg(w("blew")-.45,w("blew"),.15); seg(TM["tony"]-.15,TM["tony"]+3.1,.28); 
env=np.convolve(env,np.hanning(int(.16*SR))/np.hanning(int(.16*SR)).sum(),"same")
sfx=np.zeros(n)
# the real burnout (recorded on site), low-passed so it does not hiss
roar=load("/home/claude/clips/dvids_720750.mp4",47.77,2.35,"lowpass=f=4200,highpass=f=45"); roar/=np.abs(roar).max(); put(sfx,roar,0,.55,.02,.5)
def boom(at,g=.7,f0=95,f1=38,d=1.1):
    x=np.arange(int(d*SR))/SR; ph=2*np.pi*np.cumsum(f1+(f0-f1)*np.exp(-x*9))/SR; put(sfx,np.sin(ph)*np.exp(-x*4),at,g,.003,.05)
def pop(at,g=.35,f0=300,f1=900,d=.12):
    x=np.arange(int(d*SR))/SR; ph=2*np.pi*np.cumsum(f0+(f1-f0)*x/d)/SR; put(sfx,np.sin(ph)*np.exp(-x*22),at,g,.002,.02)
def knock(at,g=.35,f=190):
    x=np.arange(int(.14*SR))/SR; put(sfx,(np.sin(2*np.pi*f*x)+.5*np.sin(2*np.pi*f*2.76*x)+.25*np.sin(2*np.pi*f*5.4*x))*np.exp(-x*38),at,g,.001,.02)
D=w("trying")-.05
for i in range(5): knock(D+.15+i*.42,.16,150+20*(i%2))
for i in range(9): knock(w("swelled")+.05+i*.095,.22-.012*i,130)
knock(w("flopped")+.08,.55,90); boom(w("flopped")+.08,.35,70,40,.5)
pop(w("blew")+.02,.5,260,1100,.16); boom(w("blew")+.02,.35,120,60,.5)
boom(w("bang")+.02,.95,110,34,1.3)
# blower whine + firing pulses while the belt drives it
a=L[-4]["t0"]; J=[l for l in L if l["text"].startswith("On a Top")][0]["t0"]-.12; K=[l for l in L if l["text"].startswith("But Tony")][0]["t0"]-.12
x=np.arange(int((K-J+.1)*SR))/SR; f=240+ 420*(x/x[-1])**1.4; ph=2*np.pi*np.cumsum(f)/SR; wh=(np.sin(ph)+.45*np.sin(2*ph)+.25*np.sin(3*ph)+.12*np.sin(5*ph))*(.75+.25*np.sin(2*np.pi*13*x)); fp=26+22*(x/x[-1]); pp=(np.cumsum(fp)/SR)%1; pul=np.sin(2*np.pi*62*x)*np.exp(-pp*5)+.6*np.sin(2*np.pi*94*x)*np.exp(-pp*7)
from scipy.signal import butter,sosfiltfilt
pul=sosfiltfilt(butter(4,700,fs=SR,output='sos'),pul)
put(sfx,wh,J,.045,.4,.25); put(sfx,pul,J,.20,.3,.25)
# hat lands
T=L[-1]["t0"]-.18+1.25; knock(T,.4,120); knock(T+.30,.2,140); knock(T+.52,.1,150)
duck=1-.35*np.clip(np.convolve(act,np.ones(4410)/4410,"same"),0,1)
mix=voice+amb+mus*env*duck*.17+sfx*.55
fo=int(.35*SR); mix[-fo:]*=np.linspace(1,0,fo); mix=np.tanh(mix*1.15)/1.15; mix/=np.abs(mix).max()*1.06
sf.write("mix.wav",np.stack([mix,mix],1),SR); print("rms voice/music/sfx",rms(voice),rms(mus*env*.17),rms(sfx*.55))
