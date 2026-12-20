"""Private PGlite integration test. No public game data."""
import json,subprocess
db=subprocess.Popen(['node','tests/db.mjs'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
assert db.stdout.readline().strip()=='ready'
def send(i,op,**args):
 db.stdin.write(json.dumps(dict(secret=f'{i:064x}',op=op,args=args,clan=op not in ['enlist','quick','leave']))+'\n')
 db.stdin.flush()
 data=json.loads(db.stdout.readline())
 assert data.get('error')!='db',data
 return data
assert send(1,'browse')['new']
for i in [1,2]:send(i,'enlist',name='Player'+str(i),faction=0)
assert send(1,'create',tag='FOX',name='<script>',emblem=3)['error']=='name'
assert send(1,'create',tag='FOX',name='Ice Fox',emblem=3)['mine']=='FOX'
assert send(2,'create',tag='fox',name='Storm',emblem=2)['error']=='taken'
assert len(send(2,'join',tag='FOX')['members'])==2
assert send(1,'join',tag='FOX')['error']=='member'
code=send(1,'quick',rules='air',zone=0)['code']
assert send(2,'quick',rules='air',zone=1)['code']==code
send(2,'leave',code=code)
assert send(2,'browse')['board'][0]['score']==1
assert send(1,'depart',tag='FOX')['mine']==None
assert send(2,'browse')['members'][0][2]
assert send(2,'depart',tag='FOX')['board']==[]
db.stdin.close()
db.wait()
print('Clans OK')
