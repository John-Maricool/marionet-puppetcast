"""lofi.py SECONDS OUT.wav -> a soft lofi music bed made on this computer, free to use (needs numpy, scipy, soundfile)."""
import sys, numpy as np, soundfile as sf
from scipy.signal import lfilter
SR=44100; rng=np.random.default_rng(7); secs=float(sys.argv[1]); n=int(SR*(secs+3)); b=60/78
lp=lambda x,fc:(lambda a:lfilter([1-a],[1,-a],x))(np.exp(-2*np.pi*fc/SR)); hz=lambda m:440*2**((m-69)/12)
def tri(m,d,dec,a=.02):
    t=np.arange(int(SR*d))/SR; f=hz(m); return sum((2*np.abs(2*((f*k*t)%1)-1)-1) for k in (.997,1.003))*np.minimum(1,t/a)*np.exp(-t/dec)*np.minimum(1,(d-t)/.05)
def sine(m,d,dec): t=np.arange(int(SR*d))/SR; return np.tanh(2*np.sin(2*np.pi*hz(m)*t))*np.exp(-t/dec)*np.minimum(1,t/.01)*np.minimum(1,(d-t)/.05)
def kick(): t=np.arange(int(SR*.35))/SR; return np.sin(2*np.pi*np.cumsum(45+65*np.exp(-t*30))/SR)*np.exp(-t/.12)
def nz(d,dec,fc): t=np.arange(int(SR*d))/SR; x=rng.standard_normal(len(t)); return (x-lp(x,fc))*np.exp(-t/dec)
K=np.zeros(n);D=np.zeros(n)
def put(buf,x,at,g):
    i=int(at*SR)
    if i<n: j=min(n,i+len(x)); buf[i:j]+=x[:j-i]*g
P=[(53,[0,4,7,11]),(52,[0,3,7,10]),(50,[0,3,7,10]),(55,[0,4,7,10])]
for bar in range(int(secs/(4*b))+1):
    t=bar*4*b; r,q=P[bar%4]
    for i,k in enumerate(q): put(K,tri(r+12+k,4*b,1.6),t+i*.025,.08)
    put(D,sine(r-12,1.8*b,1),t,.22); put(D,sine(r-5,1.5*b,.8),t+2.5*b,.18)
    for i in (0,2.5): put(D,kick(),t+i*b,.6)
    for i in (1,3): put(D,nz(.2,.06,900),t+i*b,.12)
    for i in range(8): put(D,nz(.06,.02,6000),t+i*b/2+(.06 if i%2 else 0),.08)
x=np.tanh((lp(K,1800)*2.4+D)*1.1)[:int(SR*secs)]; sf.write(sys.argv[2],np.stack([x,x],1)/np.abs(x).max()*.85,SR)
