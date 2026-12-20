"""Play local PostgreSQL duels with deterministic clocks, never the public RPC."""
from subprocess import Popen,PIPE
import json
db=Popen(['node','tests/db.mjs'],stdin=PIPE,stdout=PIPE,text=True)
assert db.stdout.readline().strip()=='ready'
def call(i,op,**args):
 db.stdin.write(json.dumps(dict(secret=str(i)*64,op=op,args=args))+'\n')
 db.stdin.flush()
 data=json.loads(db.stdout.readline())
 assert 'error' not in data,data
 return data
for i in [1,2,3]:
 call(i,'enlist',name='Player'+str(i),faction=i-1)
legacy=call(3,'quick',zone=3)['code']
code=call(1,'quick',rules='air',zone=0)['code']
assert code!=legacy and call(2,'quick',rules='air',zone=1)['code']==code
def attack(i=1,**args):return call(i,'move',code=code,**args)
assert not attack(turn=0,target=1,mult=1)['pilot']['turn']
def clock(ms):call(1,'clock',ms=ms,code=code)
clock(4000)
for target,mult in [(0,1),(1,3)]:
 assert attack(turn=0,target=target,mult=mult)['energy']==50
t=4000
for turn in range(6):
 clock(t)
 a=attack(turn=turn,target=(turn+1)%3,mult=1)
 assert a['pilot']['turn']==turn+1
 assert attack(turn=turn,target=(turn+1)%3,mult=1)['pilot']==a['pilot']
 if 'bonus' in a['pilot']:break
 t+=1300
assert 'bonus' in a['pilot']
assert attack(turn=turn+1,target=(turn+2)%3,mult=1)['pilot']==a['pilot']
clock(t+8500)
claim=dict(turn=turn+1,action='collect',shots=[[100,0],[200,0],[300,1],[2100,2],[2400,3],[3400,2],[3450,3],[3700,3],[5500,3]])
b=attack(**claim)
assert b['hp'][1]==a['hp'][1]-220 and attack(**claim)['hp']==b['hp']
assert attack(2,turn=0,mult=1,target=2)['enemy']==b['pilot'] or b['pilot']['guard']>0
assert call(2,'leave',code=code)['result']==1
assert call(1,'world')['wins']==1
db.stdin.close()
db.wait()
print('Duel rules OK')
