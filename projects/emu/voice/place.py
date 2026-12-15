import re, json, subprocess, numpy as np, soundfile as sf
SR=48000
a,sr=sf.read("andrew_t.wav"); assert sr==SR
ALT={1.12:sf.read("andrew_1.12.wav")[0],1.16:sf.read("andrew_1.16.wav")[0]}
TEMPO={7:1.12,11:1.16,12:1.16,15:1.12,16:1.12}
L=json.load(open("andrew_t_lines.json")); OLD=json.load(open("voice_lines.json"))
out=subprocess.run(["ffmpeg","-i","andrew_t.wav","-af","silencedetect=noise=-40dB:d=0.12","-f","null","-"],capture_output=True,text=True).stderr
gs=list(zip([float(x) for x in re.findall(r"silence_start: ([0-9.]+)",out)],[float(x) for x in re.findall(r"silence_end: ([0-9.]+)",out)]))
def syl(w):
    w=re.sub(r"[^a-z]","",w.lower()) or "a"; n=len(re.findall(r"[aeiouy]+",w))-(1 if w.endswith("e") and not w.endswith("le") and len(w)>2 else 0); return max(1,n)
KEYS={0:{"birds":5.23},3:{"flattened":14.69},4:{"Machine":19.42},6:{"split":26.44},8:{"fired":33.83,"jammed":34.56},
      10:{"bumpy":40.68},12:{"need":45.27},15:{"nineteen":58.74,"forty-three":59.95,"forty-eight":60.55,"always":61.76},17:{"Undefeated.":65.89}}
place=[]; words=[]; prev_end=0.0
for li,ln in enumerate(L):
    s0,s1=ln["start"],ln["end"]
    # speech segments inside the line
    segs=[]; cur=s0
    for g0,g1 in gs:
        if g0>s0+0.02 and g1<s1-0.02: segs.append([cur,g0]); cur=g1
    segs.append([cur,s1])
    kf=1.06/TEMPO.get(li,1.06)
    segs=[[p*kf,q*kf] for p,q in segs]
    # words spread over the segments by syllables; assign each word to a segment
    ws=ln["text"].split(); sy=[syl(w) for w in ws]; tot=sum(sy); dur=sum(b-a_ for a_,b in segs)
    def at(u):  # voiced-time fraction -> (seg index, source time)
        x=u*dur
        for k,(p,q) in enumerate(segs):
            if x<=q-p+1e-9: return k,p+x
            x-=q-p
        return len(segs)-1,segs[-1][1]
    acc=0; wl=[]
    for w,s in zip(ws,sy):
        k,t0=at(acc/tot); acc+=s; _,t1=at(acc/tot); wl.append((w,k,t0,t1))
    # segment placement offsets: default -> line starts at old start, natural gaps
    off=[None]*len(segs)
    keys=KEYS.get(li,{})
    for w,k,t0,t1 in wl:
        if w.strip(",.?") in [x.strip(".") for x in keys] and off[k] is None:
            tgt=[v for kk,v in keys.items() if kk.strip(".")==w.strip(",.?")][0]
            off[k]=tgt-t0
    if li==15:
        print("L16 segs", len(segs), [(round(p,2),round(q,2)) for p,q in segs])
        if len(segs)==4:
            off=[59.65-segs[0][1], 59.85-segs[1][0], 60.42-segs[2][0], 61.30-segs[3][0]]
    if all(o is None for o in off): off[0]=OLD[li]["start"]-segs[0][0]
    # fill forward / backward keeping natural gaps (min 0.05)
    for k in range(len(segs)-2,-1,-1):
        if off[k] is None and off[k+1] is not None: off[k]=off[k+1]
    for k in range(1,len(segs)):
        if off[k] is None: off[k]=off[k-1]
        else: off[k]=max(off[k], off[k-1]-max(0,(segs[k][0]-segs[k-1][1])-0.07))  # may shrink the pause to 70 ms, never overlap
    # first segment must not start before previous line end + 0.12
    sh=max(0,(prev_end+0.12)-(segs[0][0]+off[0]))
    if sh>0: print(f"line {li+1}: pushed {sh:.2f}s later (overlap)")
    off=[o+sh for o in off] if sh>0 else off
    for k,(p,q) in enumerate(segs): place.append((p,q,p+off[k],TEMPO.get(li,1.06)))
    for w,k,t0,t1 in wl: words.append({"w":re.sub(r"[^A-Za-z'-]","",w),"s":round(t0+off[k],3),"e":round(t1+off[k],3)})
    st=segs[0][0]+off[0]; en=segs[-1][1]+off[-1]; prev_end=en
    print(f"{li+1:2d} {st:6.2f}-{en:6.2f} (old {OLD[li]['start']:6.2f}-{OLD[li]['end']:6.2f})  {ln['text'][:50]}")
N=int(69.0*SR); y=np.zeros(N)
pad=int(0.03*SR)
for p,q,d,tp in place:
    src=a if tp==1.06 else ALT[tp]
    i0=int((p)*SR)-pad; i1=int(q*SR)+pad; x=src[max(0,i0):i1].copy()
    f=min(pad,len(x)//2); x[:f]*=np.linspace(0,1,f); x[-f:]*=np.linspace(1,0,f)
    j=int(d*SR)-pad; y[max(0,j):j+len(x)]+=x[:N-max(0,j)][:len(y[max(0,j):j+len(x)])]
sf.write("voice_andrew.wav",y,SR,subtype="PCM_24")
json.dump(words,open("words_andrew.json","w"),indent=0)
for w in words:
    if w["w"] in ("birds","flattened","Machine","split","fired","jammed","bumpy","need","nineteen","forty-three","forty-eight","always","Undefeated"): print(w)
pl=sorted(place,key=lambda x:x[2])
for i in range(1,len(pl)):
    pe=pl[i-1][2]+(pl[i-1][1]-pl[i-1][0]); 
    if pl[i][2]<pe+0.05: print("tight/overlap at",round(pl[i][2],2),"gap",round(pl[i][2]-pe,3))
print([ (round(d,2),round(d+q-p,2)) for p,q,d,tp in pl if 56<d<63])
