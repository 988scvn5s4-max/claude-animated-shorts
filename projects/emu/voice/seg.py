import re, json, subprocess, numpy as np
lines=[l.split("|",1)[1] for l in open("lines.txt").read().strip().splitlines()]
out=subprocess.run(["ffmpeg","-i","andrew_raw.wav","-af","silencedetect=noise=-40dB:d=0.18","-f","null","-"],capture_output=True,text=True).stderr
ss=[float(x) for x in re.findall(r"silence_start: ([0-9.]+)",out)]; se=[float(x) for x in re.findall(r"silence_end: ([0-9.]+)",out)]
gaps=list(zip(ss,se))
# speech segments between gaps
segs=[]; 
for i in range(len(gaps)-1): segs.append((gaps[i][1],gaps[i+1][0]))
def syl(w):
    w=re.sub(r"[^a-z]","",w.lower()) or "a"; n=len(re.findall(r"[aeiouy]+",w))-(1 if w.endswith("e") and not w.endswith("le") and len(w)>2 else 0); return max(1,n)
nums={"nineteen":2,"thirty-two":3,"thirty-four":3,"forty-three":3,"forty-eight":3,"fifty":2,"thousand":2,"twenty":2}
S=[sum(syl(w) for w in l.split()) for l in lines]
T=sum(b-a for a,b in segs); rate=T/sum(S)
n=len(segs); L=len(lines)
INF=1e9; dp=np.full((L+1,n+1),INF); bk=np.zeros((L+1,n+1),int); dp[0,0]=0
for i in range(1,L+1):
  for j in range(1,n+1):
    for k in range(i-1,j):
      if dp[i-1,k]>=INF: continue
      d=sum(b-a for a,b in segs[k:j]); gapafter=(gaps[j][1]-gaps[j][0]) if j<n else 0.5
      c=dp[i-1,k]+((d-rate*S[i-1])/ (rate*S[i-1]))**2*4 - 2.0*min(gapafter,0.5)
      if c<dp[i,j]: dp[i,j]=c; bk[i,j]=k
res=[]; j=n
for i in range(L,0,-1):
  k=bk[i,j]; res.append((segs[k][0],segs[j-1][1])); j=k
res=res[::-1]
for (a,b),l in zip(res,lines): print(f"{a:6.2f} {b:6.2f} {b-a:5.2f}  {l[:70]}")
json.dump([{"text":l,"start":a,"end":b} for (a,b),l in zip(res,lines)],open("andrew_lines.json","w"),indent=1)
