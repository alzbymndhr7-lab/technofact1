import numpy as np, wave, sys
sr=44100; dur=float(sys.argv[2]); bpm=float(sys.argv[3]) if len(sys.argv)>3 else 108
seed=int(sys.argv[4]) if len(sys.argv)>4 else 1
rng=np.random.default_rng(seed); n=int(sr*dur); out=np.zeros(n); beat=60/bpm
t=np.arange(n)/sr
def env(L,a,d):
    x=np.arange(L)/sr; return np.minimum(1,x/a)*np.exp(-x/d)
roots=[[57,60,64],[53,57,60],[55,59,62],[52,55,59]]
rng.shuffle(roots)
f=lambda m:440*2**((m-69)/12)
nb=int(dur/beat)+1
for b in range(nb):
    s=int(b*beat*sr)
    if s>=n: break
    L=min(int(0.35*sr),n-s); x=np.arange(L)/sr
    if b%2==0:  # kick
        ph=2*np.pi*(50*x+60*(1-np.exp(-x*30))/30)
        out[s:s+L]+=0.9*np.sin(ph)*np.exp(-x*9)
    else:       # snare/clap
        out[s:s+L]+=0.25*rng.standard_normal(L)*np.exp(-x*22)
    # hats on 8ths
    for h in (0,0.5):
        hs=int((b+h)*beat*sr); HL=min(int(0.05*sr),n-hs)
        if 0<=hs<n: out[hs:hs+HL]+=0.06*rng.standard_normal(HL)*np.exp(-np.arange(HL)/sr*90)
    # chord pad per bar
    if b%4==0:
        ch=roots[(b//4)%4]; PL=min(int(4*beat*sr),n-s); px=np.arange(PL)/sr
        pad=sum(np.sin(2*np.pi*f(m)*px)+0.3*np.sin(2*np.pi*f(m)*2*px) for m in ch)
        out[s:s+PL]+=0.06*pad*np.minimum(1,px/0.3)*np.minimum(1,(PL/sr-px)/0.3)
        bl=min(int(beat*sr*1.8),n-s); bx=np.arange(bl)/sr
        out[s:s+bl]+=0.25*np.sin(2*np.pi*f(ch[0]-24)*bx)*np.exp(-bx*1.5)
fade=np.minimum(1,np.minimum(t/0.2,(dur-t)/1.2))
out=out*fade; out/=np.abs(out).max()*1.15
w=wave.open(sys.argv[1],'w'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
w.writeframes((out*32767).astype(np.int16).tobytes()); w.close()
