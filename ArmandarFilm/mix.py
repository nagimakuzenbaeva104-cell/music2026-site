import wave,numpy as np
def rd(p):
    w=wave.open(p);sr=w.getframerate();ch=w.getnchannels();x=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768
    return x.reshape(-1,ch),sr
m,sr=rd('music.wav');v,vsr=rd('voice.wav')
v=np.interp(np.arange(int(len(v)*sr/vsr))*vsr/sr,np.arange(len(v)),v[:,0])
n=len(m);v=np.pad(v,(0,max(0,n-len(v))))[:n]
# ducking envelope
a=np.abs(v);k=int(sr*.25);env=np.convolve(a,np.ones(k)/k,'same');env=np.clip(env*25,0,1)
k2=int(sr*.4);env=np.convolve(env,np.ones(k2)/k2,'same')
duck=1-0.6*env
out=m*duck[:,None]*0.75+v[:,None]*1.0
out/=np.abs(out).max()/0.95
w=wave.open('mix.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((out*32767).astype(np.int16).tobytes());w.close();print('mixed',n/sr)
