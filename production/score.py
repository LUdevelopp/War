import math,random,wave,struct
random.seed(31)
def s(n):return math.sin(2*math.pi*n)
with wave.open('/tmp/score.wav','wb') as out:
 out.setparams((1,2,44100,0,'NONE',''))
 low=0
 for i in range(374850):
  t=i/44100
  noise=random.uniform(-1,1)
  low=low*.89+.11*noise
  v=.12*s(46*t+1.3*s(t*.34))+.045*s(92*t)+.18*low
  v+=.06*s(110*t)+.05*s(138.59*t)+.042*s(164.81*t)
  v+=noise*.095*math.exp(-55*(t%.088))
  for beat in [0,.82,1.64,2.6,3.35,4.1,5.3,6.1,6.9,7.7]:
   u=t-beat
   if u>=0:
    v+=math.exp(-u*(2.5 if beat==4.1 else 6))*(.31*s(47*u-1.6*math.exp(-u*28))+low*(2 if beat==4.1 else .52))
  out.writeframesraw(struct.pack('<h',int(27000*math.tanh(v)*min(1,t*5,(8.5-t)*3))))
