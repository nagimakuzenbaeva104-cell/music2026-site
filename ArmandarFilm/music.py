import numpy as np, wave
import json
sr=44100; T=json.load(open('timeline.json'))['total']+0.5; N=int(sr*T); out=np.zeros((N,2))
def f(n): return 440*2**((n-69)/12)
def piano(freq,dur,vel):
    t=np.arange(int(sr*dur))/sr
    s=sum((1/k**1.6)*np.sin(2*np.pi*freq*k*t)*np.exp(-t*(1.2+k*.9)) for k in range(1,7))
    a=np.minimum(1,t/0.005); return s*a*vel
def pad(freqs,dur):
    t=np.arange(int(sr*dur))/sr; s=0
    for fr in freqs:
        for d in (-0.15,0.15): s=s+np.sin(2*np.pi*(fr+d)*t)
    env=np.minimum(1,t/1.2)*np.minimum(1,(dur-t)/1.2)
    return s*env*0.025
def add(sig,start,pan=0.5):
    i=int(start*sr)
    if i>=N: return
    j=min(N,i+len(sig)); sig=sig[:j-i]
    out[i:j,0]+=sig*(1-pan); out[i:j,1]+=sig*pan
bpm=70; beat=60/bpm; bar=beat*4
# Am F C G | Am F C E | F G Em Am | F G C(sus) ...
prog=[[57,60,64],[53,57,60],[48,52,55],[55,59,62],[57,60,64],[53,57,60],[48,52,55],[52,56,59],
      [53,57,60],[55,59,62],[52,55,59],[57,60,64],[53,57,60],[55,59,62],[48,52,55],[48,52,55]]
melody={4:[76,74,72,71],5:[72,69,72,74],6:[76,79,76,74],7:[71,68,71,72],8:[72,74,76,77],9:[79,77,76,74],10:[76,74,71,72],11:[72,71,69,69],
        12:[77,76,74,72],13:[74,76,79,77],14:[76,72,74,72],15:[72]}
t0=0.0
for bi in range(int(T/(60/70*4))+1):
    ch=prog[bi%len(prog)]
    st=t0+bi*bar
    if st>T: break
    add(pad([f(n) for n in ch],bar+1.2),st)
    add(piano(f(ch[0]-12),3.5,.32),st,.4)
    arp=[ch[0],ch[1],ch[2],ch[1]+12 if False else ch[2]+5 if False else ch[1]+12,ch[2],ch[1],ch[2],ch[0]+12]
    for k,n in enumerate(arp):
        add(piano(f(n),2.2,.13),st+k*beat/2,0.35+0.3*(k%2))
    if bi in melody:
        notes=melody[bi]
        for k,n in enumerate(notes):
            add(piano(f(n),3.0 if bi<15 else 6,.2),st+k*beat,.55)
# final sustain
add(pad([f(n) for n in [48,55,60,64,67]],6),T-6.5)
# reverb
ir_len=int(sr*2.2); ir=np.random.RandomState(1).randn(ir_len)*np.exp(-np.arange(ir_len)/sr*3.0)
for c in range(2):
    L=N+ir_len; n2=1<<int(np.ceil(np.log2(L)))
    wet=np.fft.irfft(np.fft.rfft(out[:,c],n2)*np.fft.rfft(ir,n2),n2)[:N]
    out[:,c]=out[:,c]*.8+wet*.012
# fades
fi=int(sr*1.5); out[:fi]*=np.linspace(0,1,fi)[:,None]
fo=int(sr*3); out[-fo:]*=np.linspace(1,0,fo)[:,None]
out/=np.max(np.abs(out))/0.85
d=(out*32767).astype(np.int16)
w=wave.open('music.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes(d.tobytes()); w.close()
print('ok')
