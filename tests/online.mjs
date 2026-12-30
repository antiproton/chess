/* Erstellt: 30.12.2026 | Letzte Änderung: 30.12.2026 */
import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import {spawn} from 'node:child_process'
import {mkdtemp, copyFile, rm, readFile, writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {setTimeout as wait} from 'node:timers/promises'

const dir=await mkdtemp(join(tmpdir(),'web-chess-'))
for (const file of ['config.php','online.php','rules.php']) {
  await copyFile(new URL('../'+file,import.meta.url),join(dir,file))
}
const server=spawn(process.env.PHP_BINARY||'php',['-S','127.0.0.1:0'],{cwd:dir})
const tokens=Array.from({length:6},()=>randomBytes(32).toString('hex'))
try {
  const url=await new Promise((resolve,reject)=>{
    server.once('error',reject)
    server.once('exit',()=>reject(Error('PHP failed to start')))
    server.stderr.on('data',data=>{
      const address=data.toString().match(/http:\/\/127\.0\.0\.1:\d+/)
      if (address) resolve(address[0]+'/online.php')
    })
  })
  async function send(i,action='poll',fields={}) {
    const response=await fetch(url,{method:'POST',headers:{'X-Web-Chess':'1','Content-Type':'application/json'},
      body:JSON.stringify({token:tokens[i],action,...fields})})
    return response.json()
  }
  const offer=(i,color='w',base=60)=>send(i,'create',{name:'Player '+i,base,inc:0,color})
  const timed=await send(0,'create',{name:'Waiting',base:180,inc:2,color:'b'})
  assert.equal(timed.remaining,120000)
  const file=join(dir,'data','chess.php')
  const raw=await readFile(file,'utf8')
  const prefix=raw.slice(0,raw.indexOf('{'))
  const db=JSON.parse(raw.slice(prefix.length))
  const item=db.offers[timed.own]
  item.deadline=Date.now()-1
  await writeFile(file,prefix+JSON.stringify(db))
  assert.equal((await send(1)).offers.length,0)
  assert.equal((await send(1,'join',{id:timed.own,name:'Late'})).error,'changed')
  const another=await send(1,'create',{name:'Second',base:180,inc:2,color:'w'})
  assert(another.own)
  const results=await Promise.all([send(0),send(0)])
  assert.deepEqual(results.map(r=>r.bot).filter(Boolean),[{id:timed.own,base:180,inc:2,side:'b'}])
  assert(results.every(r=>!r.game && !r.own))
  await send(1,'cancel',{id:another.own})
  assert.equal((await send(1)).bot,null)
  const first=await offer(0)
  assert(first.own)
  assert.equal((await send(0,'cancel',{id:first.own})).own,null)
  assert.equal((await send(1)).offers.length,0)
  const open=await offer(0)
  const replies=await Promise.all([1,2].map(i=>send(i,'join',{id:open.own,name:'Guest'})))
  assert.equal(replies.filter(x=>x.game).length,1)
  const black=replies[0].game?1:2
  const {id}=replies.find(x=>x.game).game
  const chat=(i,cmd,fields={})=>send(i,'chat',{id,cmd,...fields})
  const outsider=black===1?2:1
  assert.equal((await chat(outsider,'text',{text:'no'})).error,'changed')
  assert.equal((await send(outsider)).game,null)
  assert.equal((await chat(0,'text',{text:'  '})).error,'message')
  assert.equal((await chat(0,'text',{text:'a'.repeat(501)})).error,'message')
  const txt='Hallo ♟️'
  await chat(0,'text',{text:txt})
  const board=(await send(black)).game
  assert.equal(board.chat.messages[0].text,txt)
  assert.equal(board.chat.messages[0].from,'w')
  const call=(await chat(black,'invite',{kind:'video'})).game.chat.call.id
  assert.equal((await chat(outsider,'answerCall',{call})).error,'changed')
  assert.equal((await chat(black,'answerCall',{call})).error,'changed')
  assert.equal((await chat(black,'signal',{call,sdp:'v=0'})).error,'changed')
  assert.equal((await chat(0,'answerCall',{call})).game.chat.call.accepted,true)
  await chat(black,'signal',{call,sdp:'v=0'})
  assert.equal((await chat(0,'signal',{call,sdp:'v=0'})).game.chat.call.answer,'v=0')
  await chat(black,'connected',{call})
  assert.equal((await send(0)).game.chat.call.offer,undefined)
  const play=(i,move,ply)=>send(i,'move',{id,move,ply})
  assert.equal((await play(black,'e7e5',0)).error,'changed')
  assert.equal((await play(0,'e2e5',0)).error,'illegal')
  for (const [ply,move] of ['f2f3','e7e5','g2g4','d8h4'].entries()) {
    assert.equal((await play(ply%2?black:0,move,ply)).game.moves.length,ply+1)
  }
  assert.equal((await send(0)).game.end,'board')
  assert.equal((await send(0,'rematch',{id})).game.rematch,'w')
  assert.equal((await send(0,'cancelRematch',{id})).game.rematch,null)
  await send(black,'rematch',{id})
  const next=(await send(0,'rematch',{id,accept:true})).game
  assert.notEqual(next.id,id)
  assert.equal(next.chat.id,board.chat.id)
  assert.equal(next.chat.messages[0].from,'b')
  assert.equal(next.chat.call.from,'w')
  assert.equal(next.chat.call.id,call)
  assert.equal((await send(0,'chat',{id:next.id,cmd:'hangup',call})).game.chat.call,null)
  assert.equal(next.side,'b')
  assert.equal(next.end,null)
  assert.equal(next.time.b,60000)
  assert.deepEqual(next.moves,[])
  assert.equal((await send(black)).game.id,next.id)
  await offer(3,'w',1)
  await offer(4,'w',1)
  assert.equal((await send(5)).offers.length,2)
  assert.equal((await offer(5,'b',1)).game.side,'b')
  await wait(1100)
  assert.equal((await send(5)).game.end,'timeout')
  console.log('Online chess tests passed')
} finally {
  server.kill()
  await rm(dir,{recursive:true,force:true})
}
