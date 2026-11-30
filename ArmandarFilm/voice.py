import subprocess, wave, json, numpy as np, sys
M='../tts/kk.onnx'; SP='5'; SR=22050
lines=[ # per scene: list of (subtitle, spoken text)
 [("Менің атым — Армандар орындалады.","Менің атым Армандар орындалады."),("Бұл — менің оқиғам.","Бұл менің оқиғам.")],
 [("Бір күні өмірімге Бауыржан келді...","Бір күні өмірімге Бауыржан келді.")],
 [("...мен Құлсарыға келін болып түстім.","Мен Құлсарыға келін болып түстім.")],
 [("Бөтен қала еді...","Бөтен қала еді."),("Бірақ қасымда ол болды.","Бірақ қасымда ол болды.")],
 [("Алла бізге екі бала берді:","Алла бізге екі бала берді."),("үлкені — ұл, кішісі — қыз.","Үлкені ұл, кішісі қыз."),("Үйіміз күлкіге толды.","Үйіміз күлкіге толды.")],
 [("Он жыл өтті.","Он жыл өтті."),("Құлсары — менің екінші туған жерім.","Құлсары менің екінші туған жерім болды.")],
 [("Армандар шынымен орындалады.","Армандар шынымен орындалады."),("Тек сену керек.","Тек сену керек.")],
]
mins=[7.5,8,7,7.5,8.5,7.5,10]; lead=[1.0,1.6,0.6,0.6,0.8,0.5,0.6]
def tts(text):
    subprocess.run(['python3','-m','piper','-m',M,'-s',SP,'--length-scale','1.12','-f','tmp.wav'],input=text.encode(),check=True,capture_output=True)
    w=wave.open('tmp.wav');x=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768
    nz=np.where(np.abs(x)>0.01)[0]; return x[max(0,nz[0]-200):nz[-1]+800]
scenes=[];clips=[];T=0
for i,sc in enumerate(lines):
    t=lead[i];subs=[]
    for k,(sub,sp) in enumerate(sc):
        a=tts(sp);clips.append((T+t,a));subs.append([round(t-.15,3),round(t+len(a)/SR+.35,3),sub]);t+=len(a)/SR+(0.55 if i!=6 else 1.6)
    dur=max(mins[i],t+0.9)
    for s in subs[:-1]: pass
    for k in range(len(subs)-1): subs[k][1]=min(subs[k][1],subs[k+1][0])
    subs[-1][1]=round(dur-.35,3)
    scenes.append({'dur':round(dur,3),'sub':subs});T+=dur
T=round(T,3);N=int(T*SR)+SR;v=np.zeros(N,np.float32)
for st,a in clips: i=int(st*SR);v[i:i+len(a)]+=a
v=v/np.abs(v).max()*0.9
w=wave.open('voice.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((v*32767).astype(np.int16).tobytes());w.close()
# envelope at 30fps for mouth
hop=SR//30;env=[float(min(1,np.sqrt(np.mean(v[i:i+hop]**2))*9)) for i in range(0,int(T*SR),hop)]
json.dump({'total':T,'scenes':scenes,'env':[round(e,3) for e in env]},open('timeline.json','w'),ensure_ascii=False)
open('timeline.js','w').write('window.TIMELINE='+open('timeline.json').read()+';')
print(T,[s['dur'] for s in scenes])
