const assert=require('node:assert/strict')
global.window=global
require('../eco/cards')
assert.equal(lessons.length,15)
assert.equal(talks.length,15)
assert.equal(transfer.length,15)
const set=new Set()
for (const line of more) {
 const [header,es,ja,why]=line.split('|')
 assert(header&&ja&&why&&es.split('*').length===3&&es.split('*')[1])
 const text=es.replaceAll('*','')
 assert(!set.has(text),text)
 set.add(text)
}
lessons.forEach((_,i)=>{
 assert(more.some(t=>t.startsWith((i+1)+' ')))
 assert.equal(new Set(talks[i].slice(1)).size,3)
 const [q,,answer]=transfer[i]
 assert(!set.has(q.replace('___',answer)))
})
console.log(lessons.length,more.length)
require('../eco/scenes')
require('../eco/clips')
assert.equal(contrasts.length,more.length)
more.forEach((s,i)=>assert.notEqual(contrasts[i],s.split('*')[1],s))
for(const scene of scenes) for(const row of scene.slice(4)){
 const [id,intro,q,a,b,c,word,why]=row.split('|')
 assert(clips[id]&&intro&&q&&word&&why&&new Set([a,b,c]).size===3)
}
