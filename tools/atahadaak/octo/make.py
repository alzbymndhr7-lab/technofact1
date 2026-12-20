"""ريلز موقع التحدي بالأخطبوط. python3 make.py spec.json out.mp4 [--stills]"""
import asyncio,json,os,subprocess,sys,wave,ssl
import numpy as np,certifi
certifi.where=lambda:"/root/.ccr/ca-bundle.crt"
import edge_tts,edge_tts.communicate as ec
ec.SSL_CTX=ssl.create_default_context(cafile="/root/.ccr/ca-bundle.crt")
from playwright.async_api import async_playwright
SR=44100;H=os.path.dirname(os.path.abspath(__file__));sp=json.load(open(sys.argv[1]));out=os.path.abspath(sys.argv[2]);W=out+'.d';os.makedirs(W,exist_ok=True)
async def tts(n,x):
    p=f'{W}/{n}.mp3'
    if not os.path.exists(p) or not os.path.getsize(p):await edge_tts.Communicate(x,'ar-JO-TaimNeural',rate='+16%').save(p)
    c='silenceremove=start_periods=1:start_threshold=-45dB'
    r=subprocess.run(['ffmpeg','-v','error','-i',p,'-af',f'{c},areverse,{c},areverse','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
    return np.frombuffer(r,np.float32)
def tone(f0,d,f1=None,v=.3,k=8):
    n=int(SR*d);f=np.geomspace(f0,f1 or f0,n);return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-k*np.arange(n)/SR)*v
async def main():
    A=[];S=[];ink=[];t=0
    def add(at,a,v=1):A.append((at,a*v))
    a=await tts('hook',sp['hook_voice']);d=len(a)/SR+.35;S.append(dict(k='hook',t=0,d=d,a=sp['hook'][0],b=sp['hook'][1]));add(.12,a);add(0,tone(240,.3,700));talk=[(.12,a)];t=d
    for i,q in enumerate(sp['qs']):
        ink.append(dict(t=t,c='#ff0033' if i else '#0f0f0f',x=540,y=1000));add(t-.22,tone(260,.4,50,.5))
        a=await tts(f'q{i}',q['voice']);v=len(a)/SR+.3;add(t+.2,a)
        for j in range(3):add(t+v+j,tone(1500 if j<2 else 2000,.07,v=.25,k=50))
        if q.get('open'):
            r=await tts(f'r{i}','اكتب جوابك بالتعليقات!')
        else:
            r=await tts(f'r{i}',q['reveal']);[add(t+v+3+j*.07,tone(f,.5,v=.2)) for j,f in enumerate((659,880,1319))]
        e=max(1.35,len(r)/SR+.45);add(t+v+3+.15,r);S.append(dict(k='q',t=t,d=v+3+e,v=v,q=q['q'],o=q['o'],c=q.get('c'),open=q.get('open')));t+=v+3+e
    ink.append(dict(t=t,c='#ff0033',x=540,y=1000));add(t-.22,tone(260,.4,50,.5))
    a=await tts('cta1',sp['cta'][0]);b=await tts('cta2',sp['cta'][1]);p=len(a)/SR+.45;add(t+.2,a);add(t+p+.15,b);add(t+p,tone(500,.2,1000));talk+=[(t+.2,a),(t+p+.15,b)]
    d=p+len(b)/SR+1.1;S.append(dict(k='cta',t=t,d=d,p=p));t+=d
    N=int(t*30);mix=np.zeros(int(N/30*SR)+SR,np.float32);env=np.zeros(N+60)
    for at,a in A:s=int(max(0,at)*SR);e=min(len(mix),s+len(a));mix[s:e]+=a[:e-s]
    for at,a in talk:
        f=int(at*30)
        for j in range(0,len(a)//1470):
            if f+j<len(env):env[f+j]=min(1,float(np.sqrt((a[j*1470:(j+1)*1470]**2).mean()))*6)
    bed=np.zeros_like(mix);bt=60/124;notes=[110,110,165,131]
    for j in range(int(t/bt)+1):
        for at,x in((j*bt,tone(120,.16,45,.5,18)),((j+.5)*bt,tone(notes[j//2%4]*2,.22,v=.22,k=12)),(j*bt,tone(notes[j//2%4],.3,v=.3,k=7))):s=int(at*SR);e=min(len(bed),s+len(x));bed[s:e]+=x[:e-s]
    sm=np.convolve(np.abs(mix[::441]),np.ones(25)/25,'same');mix+=bed*.28*np.interp(np.arange(len(mix)),np.arange(len(sm))*441,1/(1+sm*9))
    mix=mix[:int(N/30*SR)];mix*=.92/np.abs(mix).max()
    with wave.open(f'{W}/a.wav','w') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mix*32767).astype(np.int16).tobytes())
    print(out,round(t,1),'s',[round(x['t'],1) for x in S])
    async with async_playwright() as pw:
        b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files']);g=await b.new_page(viewport=dict(width=1080,height=1920));g.on('pageerror',lambda e:print('ERR',e));await g.goto('file://'+H+'/page.html')
        await g.evaluate('d=>{D=d;render(0);return document.fonts.ready}',dict(s=S,ink=ink,env=[float(x) for x in env]));await g.evaluate("Promise.all([document.fonts.load('90px L','سؤال'),document.fonts.load('90px L','10'),document.fonts.load('700 60px P','سؤال')])")
        if '--stills' in sys.argv:
            q=S[1]
            for i,x in enumerate([1.2,q['t']-.08,q['t']+q['v']+1.3,q['t']+q['v']+3.6,S[3]['t']+S[3]['v']+3.8,S[4]['t']+1.2,S[4]['t']+S[4]['d']-.6]):await g.evaluate('t=>render(t)',x);await g.screenshot(path=f'{W}/s{i}.jpg',type='jpeg',quality=85)
            return
        ff=subprocess.Popen(['ffmpeg','-y','-v','error','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-i',f'{W}/a.wav','-c:v','libx264','-preset','veryfast','-crf','19','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart',out+'.part.mp4'],stdin=subprocess.PIPE)
        for i in range(N):await g.evaluate('t=>render(t)',i/30);ff.stdin.write(await g.screenshot(type='jpeg',quality=92))
        ff.stdin.close()
        if ff.wait()==0:os.rename(out+'.part.mp4',out);print('ok',N)
asyncio.run(main())
