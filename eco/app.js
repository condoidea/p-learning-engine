const tracks=[14,17,21,25,29,32,36,40,43,46,49,53,56,60,63]
const path='eco/素材（適切な場所に移したり不要になったものは消す）/'
const src=id=>files[id]?.url||window.embedded?.[id]||path+id
function track(n,i){return String(tracks[n-1]+i).padStart(3,'0')+'.mp3'}
function dialog(n){
 let [q,...answers]=talks[n-1]
 view('<small>CONVERSACIÓN　/　'+pad(n)+'</small><h1>'+q+'</h1><div id="answer">'+mix(answers).map(a=>btn(a,'pick('+n+','+answers.indexOf(a)+')')).join('')+'</div>'+btn('課に戻る','lesson('+n+')'))
 listen(clip("D"+tracksDialog[n-1]))
}
function pick(n,i){
 if(i){msg.textContent='答えは「'+talks[n-1][1]+'」。その部分に耳を澄ませてみよう。';listen(clip('D'+tracksDialog[n-1]));return} $('#answer').innerHTML='<h1>✓ '+talks[n-1][1]+'</h1>';win()
}
function check(n){
 let [q,ja,...opts]=transfer[n-1]
 S.check??={};S.check[n]='opened';save()
 view('<small>初見チェック　/　練習成績には含めません</small><p class="es">'+q+'</p>'+ja+'<div id="answer">'+mix(opts).map(o=>btn(o,'checked('+n+','+opts.indexOf(o)+')')).join('')+'</div>'+btn('課に戻る','lesson('+n+')'))
}
function checked(n,i){
 S.check[n]=!i;save()
 $('#answer').innerHTML='<p class="hint">'+(i?'見本':'正解')+'</p><p class="es">'+transfer[n-1][0].replace('___',transfer[n-1][2])+'</p>'
}

const $=s=>document.querySelector(s), root=$('main'), msg=$('#msg')
const key='eco.v1'+(/sandbox|e2e/.test(location.search)?'.sandbox':'')
let S=JSON.parse(localStorage.getItem(key)||'{"seen":{},"star":{},"stats":{},"log":[],"heard":{}}')
const save=()=>localStorage.setItem(key,JSON.stringify(S))
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const btn=(s,f,c='wide')=>'<button class="'+c+'" onclick="'+f+'">'+s+'</button>'
const bar=(...s)=>'<div class="bar">'+s.join('')+'</div>'
const pad=n=>String(n).padStart(2,'0')
const day=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*60000)/86400000)
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
let cards=[],book=window.book||[],files={},player,dispose,current
function stop(){if(player){player.pause();player=null}if(dispose){dispose();dispose=null}msg.textContent=''}
function view(html){document.body.append(msg);stop();root.innerHTML=html;scrollTo(0,0)}
function parse(line,id,clip){
 let [l,topic]=line.split('|')[0].split(/ (.+)/),[,es,ja,why]=line.split('|'),[a,b,c]=es.split('*')
 if(!b||c===undefined||!ja||!why||!(+l>=1&&+l<=15))throw Error('教材形式')
 return {l:+l,topic,a,b,c,text:a+b+c,ja,why,id,pool:'practice',...clip}
}
function init(){
 let count={}
 cards=more.map(t=>{let l=t.split(' ')[0];count[l]=(count[l]||0)+1;return parse(t,'L'+pad(l)+'-'+pad(count[l]))})
 for(let r of book)cards.push(parse(r.line,r.id,r))
 for(let r of cards){if(files[r.id+'.mp3'])Object.assign(r,{audioId:r.id+'.mp3',startMs:0,endMs:files[r.id+'.mp3'].ms})}
 cards.sort((a,b)=>a.l-b.l||Number(!!b.audioId)-Number(!!a.audioId))
 home()
}
const audioOK=r=>!!(r.audioId&&(files[r.audioId]||window.embedded?.[r.audioId]||/^0[0-9]{2}\.mp3$/.test(r.audioId)))
async function loadAudio(id){return files[id]||await (await fetch(src(id))).blob()}
function list(n){return cards.filter(x=>x.l===n)}
const seen=r=>S.seen[r.id]!=null
function full(r){return '<div lang="es" class="es">'+esc(r.a)+'<mark>'+esc(r.b)+'</mark>'+esc(r.c)+'</div><p>'+esc(r.ja)+'</p><div class="hint">'+esc(r.why)+'</div>'}
function db(){
 return new Promise((resolve,reject)=>{
 let req=indexedDB.open('eco.files.v1'+key,1)
 req.onupgradeneeded=()=>req.result.createObjectStore('data')
 req.onsuccess=()=>resolve(req.result)
 req.onerror=()=>reject(req.error)
 })
}
async function importFiles(input){
 try{
 let changes=[],data=book
 for(let file of input){
 if(/\.json$/i.test(file.name)){
 data=JSON.parse(await file.text());let ids=new Set
 for(let r of data){
 if(!/^B\d+-\d+$/.test(r.id)||ids.has(r.id)||!/^\d{3}\.mp3$/.test(r.audioId)||!(0<=r.startMs&&r.startMs<r.endMs))throw Error('教材ID・区間を確認してください')
 ids.add(r.id);parse(r.line,r.id)
 }
 changes.push(['book',data])
 }else if(/^(\d{3}|L\d\d-\d\d)\.mp3$/.test(file.name)){
 let a=new Audio(),url=URL.createObjectURL(file)
 let ms=await new Promise((ok,no)=>{a.onloadedmetadata=()=>ok(Math.floor(a.duration*1000));a.onerror=()=>no(Error(file.name));a.src=url})
 URL.revokeObjectURL(url);changes.push([file.name,{file,ms}])
 }}
 if(!changes.length)throw Error('対象ファイルなし')
 let conn=await db(),tx=conn.transaction('data','readwrite')
 for(let [k,v] of changes)tx.objectStore('data').put(v,k)
 tx.oncomplete=()=>location.reload()
 tx.onabort=()=>msg.textContent='保存失敗。端末の空き容量を確認してください。'
 }catch(e){msg.textContent=e.message}
}
db().then(conn=>{
 const req=conn.transaction('data').objectStore('data').openCursor()
 req.onsuccess=()=>{
 let c=req.result
 if(!c){init();return}
 if(c.key==='book')book=c.value
 else{let {file,ms}=c.value;files[c.key]=Object.assign(file,{ms,url:URL.createObjectURL(file)})}
 c.continue()
 }
}).catch(()=>init())
const tracksDialog=[16,19,23,27,31,34,38,42,45,48,51,55,58,62,65]
const clip=id=>({id,audioId:clips[id][0],startMs:clips[id][1],endMs:clips[id][2]})
const missions=scenes.flatMap((s,i)=>s.slice(4).map(line=>{
 let [id,intro,q,right,x,y,text,why]=line.split('|')
 return {...clip(id),l:i+1,intro,q,right,x,y,text,why,pool:'practice'}
}))
let sound,round=[],type,step,points,active,missed,lock
S.stamps??={}
const audioCache=new Map()
async function listen(r,rate=1,done){
 stop()
 const a=player=new Audio()
 a.setAttribute('playsinline','')
 try{
 if(!audioCache.has(r.id)){
 const blob=await ecoClip([r],loadAudio)
 if(player!==a)return
 audioCache.set(r.id,URL.createObjectURL(blob))
 }
 if(player!==a)return
 a.src=audioCache.get(r.id);a.playbackRate=rate
 a.onended=()=>{if(player===a)done?.()}
 await a.play()
 }catch(e){if(player===a){msg.textContent='再生できませんでした。';msg.append(Object.assign(document.createElement('button'),{textContent:'もう一度',onclick:()=>listen(r,rate,done)}))}}
}
function win(){
 try{
 sound??=new AudioContext();sound.resume()
 ;[523,659,784].forEach((v,i)=>{
 let o=sound.createOscillator(),g=sound.createGain(),t=sound.currentTime+i*.072
 o.frequency.value=v;g.gain.setValueAtTime(.045,t);g.gain.exponentialRampToValueAtTime(.0001,t+.32)
 o.connect(g).connect(sound.destination);o.start(t);o.stop(t+.33)
 })
 }catch{}
 for(let i=0;i<16;i++){
 let star=document.createElement('em');star.textContent=i%2?'✦':'●'
 star.style.cssText='position:fixed;pointer-events:none;top:40%;left:50%;color:'+['#e18344','#00ae89','#ffbf36'][i%3]
 document.body.append(star)
 star.animate([{transform:'scale(.5)'},{transform:'translate('+(Math.random()*320-160)+'px,'+(Math.random()*230-160)+'px) rotate(170deg)',opacity:0}],{duration:650}).onfinish=()=>star.remove()
 }
}
const stamp=r=>S.stamps[r.id]||{}
const forLesson=n=>missions.filter(r=>r.l===n)
const count=n=>forLesson(n).filter(r=>stamp(r).done).length
const due=()=>missions.filter(r=>stamp(r).due<=day()||S.star[r.id]).sort((a,b)=>Number(!!S.star[b.id])-Number(!!S.star[a.id])||stamp(a).due-stamp(b).due).slice(0,5)
const boss=()=>mix(missions.filter(r=>stamp(r).level>0)).slice(0,5)
function home(){
 let n=scenes.findIndex((s,i)=>count(i+1)<s.length-4)+1||1,s=scenes[n-1]
 let marked=cards.filter(r=>S.star[r.id]&&!missions.some(m=>m.id===r.id));let total=scenes.filter((s,i)=>count(i+1)===s.length-4).length
 view((marked.length?btn('★ あとで復習　'+marked.length+'件','example('+cards.indexOf(marked[0])+')'):'')+(due().length?btn('↻　今日のおさらい　'+due().length+'問','start(0)','wide cta'):'')+
 '<div class="hero"><small>STAGE '+pad(n)+'　/　15</small><div class="pic">'+s[0]+'</div><h1>'+s[1]+'</h1><p>'+s[2]+'</p>'+btn((count(n)?'続きから':'はじめる')+'　▶','start('+n+')')+'</div>'+
 bar(btn('🎧 移動中の復習','travel()',''),btn('🏆 ボス戦','start(-1)',''))+
 '<h2>旅のスタンプ　'+total+' / 15</h2><div class="map">'+scenes.map((v,i)=>btn('<span>'+v[0]+'</span><small>'+pad(i+1)+' '+v[1]+'</small><br>'+dots(count(i+1),v.length-4),'lesson('+(i+1)+')',count(i+1)===v.length-4?'gold':'')).join('')+'</div><details><summary>教材の追加</summary>私用JSON・追加MP3を選択<input type="file" accept=".json,.mp3" multiple onchange="importFiles(this.files)"></details>')
}
const dots=(a,b)=>'★'.repeat(a)+'☆'.repeat(Math.max(0,b-a))
function lesson(n){
 let s=scenes[n-1]
 view('<small>STAGE '+pad(n)+'</small><h1>'+s[0]+' '+s[1]+'</h1><p>'+s[2]+'</p>'+btn('▶ '+(count(n)===s.length-4?'もう一周':'チャレンジ'),'start('+n+')','wide cta')+btn('会話を聞いて答える','dialog('+n+')')+
 (count(n)&&!S.check?.[n]?btn('初見チェック（採点なし）','check('+n+')'):'')+
 '<details><summary>この課の要点</summary><p style="white-space:pre-line">'+esc(notes[n-1])+'</p></details><h2>さらに練習　・　語句と意味を選ぶ</h2>'+list(n).map(r=>btn((S.built?.[r.id]?'✓ ':'')+esc(r.topic)+'　'+(audioOK(r)?'▶':'›'),'example('+cards.indexOf(r)+')')).join(''))
}
function example(i){
 current=cards[i];S.seen[current.id]??=day();save()
 view('<small>見本　・　色のついた部分に注目</small><section class="box">'+full(current)+'</section>'+btn('タップで確かめる','build()','wide cta')+btn('課に戻る','lesson(current.l)'))
 if(audioOK(current))listen(current)
}
function build(){
 let r=current,alt=contrasts[more.indexOf(r.line)]||contrasts[more.findIndex(t=>t.split('|')[1]===r.a+'*'+r.b+'*'+r.c)]
 let values=alt?[r.b,alt]:[r.ja,...mix(list(r.l).filter(t=>t.ja!==r.ja)).slice(0,2).map(t=>t.ja)]
 view('<small>見本と同じ'+(alt?'語句':'意味')+'をタップ</small><section class="box">'+(alt?esc(r.ja):'')+'<p class="es">'+(alt?esc(r.a)+' ___ '+esc(r.c):esc(r.text))+'</p><div id="tiles"></div><p id="help"></p></section>'+btn('見本に戻る','example(cards.indexOf(current))'))
 for(let x of mix(values)){
 let el=document.createElement('button');el.textContent=x;el.className='wide'
 el.onclick=()=>{
 if(x!==values[0]){$('#help').textContent=r.why+'　見本は '+r.b+'。もう一度選ぼう。';return}
 S.built??={};S.built[r.id]=day();delete S.star[r.id];save()
 let next=list(r.l).find(t=>!S.built[t.id])
 view('<b>✓ ¡Bien!</b>'+full(r)+(next?btn('次の見本へ','example('+cards.indexOf(next)+')','wide cta'):'')+btn('課に戻る','lesson(current.l)'))
 win();if(audioOK(r))listen(r)
 }
 $('#tiles').append(el)
 }
}
function start(n){
 type=n;step=points=0
 round=n===0?due():n<0?boss():forLesson(n).filter(r=>!stamp(r).done)
 if(!round.length&&n>0)round=forLesson(n)
 if(!round.length){root.prepend(msg);msg.textContent=n<0?'後日のおさらいで自力正解した注文や会話がボス戦に登場します。':'今日の復習は完了です。';return}
 turn()
}
function turn(){
 active=round[step];missed=false;lock=false
 let r=active
 if(type<=0||stamp(r).done){question();return}
 S.seen[r.id]??=day();save()
 view(header()+art(r)+'<section class="box"><small>まずはお手本</small><p class="es">'+r.text+'</p>'+r.intro+'</section>'+bar(btn('↻ 聞く','listen(active)',''),btn('やってみる →','question()','cta')))
 listen(r)
}
function art(r){return '<div class="art">'+(r.l===1?['🛎️','☕','☕ 🥖','🧾'][forLesson(1).indexOf(r)]:scenes[r.l-1][0])+'</div>'}
function header(){return '<article><b>'+scenes[active.l-1][1]+'</b><span class="score">'+dots(points,round.length)+'</span></article>'}
function question(){
 lock=false
 let r=active
 view(header()+art(r)+'<h1>'+r.q+'</h1>'+(r.l===1&&['B14-10','B14-12'].includes(r.id)?'<p>'+(r.id==='B14-10'?'¿Azúcar?':'¿Otro café?')+'</p>':bar(btn('▶ 聞き直す','repeatAudio(1)',''),btn('ゆっくり','repeatAudio(.8)','')))+mix([r.right,r.x,r.y]).map(x=>btn(x,'answer('+[r.right,r.x,r.y].indexOf(x)+')','wide pick')).join('')+btn('ヒント','hint()'))
 if($('#msg')&&!(r.l===1&&['B14-10','B14-12'].includes(r.id)))listen(r)
}
function repeatAudio(rate){missed=true;listen(active,rate)}
function hint(){missed=true;msg.textContent=active.why}
function answer(i){
 if(lock)return
 lock=true
 let r=active,z=S.stamps[r.id]??={},d=day()
 if(i){
 missed=true;z.due=d;S.star[r.id]=1;save()
 view(header()+'<section class="box"><b>ここに注目</b><p class="es">'+r.text+'</p><p>'+r.why+'</p><p>選んだ答え　'+[r.right,r.x,r.y][i]+'</p><div class="hint">✓ '+r.right+'</div></section>'+bar(btn('ゆっくり','listen(active,.8)',''),btn('もう一度 →','question()','cta')))
 listen(r,.85);return
 }
 let clean=type===0&&!missed&&z.done&&z.due<=d&&z.last<d&&S.heardDay?.[r.id]!==d
 if(clean)z.level=Math.min(4,(z.level||0)+1)
 if(type!==-1&&(!z.done||z.due<=d||missed))z.due=d+(clean?[1,3,7,14,30][z.level]:1)
 z.done=true;z.last=d;delete S.star[r.id];save();points++
 view(header()+'<div class="art">'+(r.l===1?['☕','☕ 🥖','🍬','✨'][forLesson(1).indexOf(r)]:'✨')+'</div><section class="box"><b>'+(missed?'取り返した！':clean?'覚えていた！':'¡Muy bien!')+'</b><h1>'+r.right+'</h1><p class="es">'+r.text+'</p>'+r.why+'</section>'+btn(step+1===round.length?'結果を見る →':'次へ →','nextTurn()','wide cta'))
 win();if(r.l===1&&['B14-10','B14-12'].includes(r.id))listen(r)
}
function nextTurn(){
 if(++step<round.length){turn();return}
 let n=active.l,s=scenes[n-1]
 view('<div class="hero"><small>'+dots(points,round.length)+'</small><div class="art">'+(type>0?s[0]:'🏆')+'</div><h1>'+ (type>0?s[3]:'復習クリア！')+'</h1><p>'+points+'問クリア。次のおさらいはホームに届きます。</p></div>'+btn('ホームへ','home()','wide cta')+btn('この課をもっと練習','lesson('+n+')'))
 win()
}
function travel(){
 view('<div id="travel"></div>')
 let byId=new Map([...missions,...cards.filter(audioOK)].filter(seen).map(r=>[r.id,r]))
 dispose=mountEcoTravel($('#travel'),{utterances:[...byId.values()],learnedIds:new Set(byId.keys()),loadAudio,savedIds:Object.keys(S.star),onSave(id,a){if(a)S.star[id]=1;else delete S.star[id];save()},onListen(id){S.heard[id]=(S.heard[id]||0)+1;S.heardDay??={};S.heardDay[id]=day();save()}})
}
