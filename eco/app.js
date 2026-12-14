const tracks=[14,17,21,25,29,32,36,40,43,46,49,53,56,60,63]
const path='eco/素材（適切な場所に移したり不要になったものは消す）/'
const src=id=>files[id]?.url||window.embedded?.[id]||path+id
function track(n,i){return String(tracks[n-1]+i).padStart(3,'0')+'.mp3'}
function shelf(n){
 let h='<details><summary>原音を通して聞く</summary>'+['文型','例文'].map((s,i)=>btn('▶ '+s,'whole('+n+','+i+')')).join('')+'</details>'
 return h+'<details><summary>この課の要点</summary><p style="white-space:pre-line">'+esc(notes[n-1])+'</p></details>'+btn('会話を聞く　›','dialog('+n+')')+(list(n).some(seen)&&!S.check?.[n]?btn('初見チェック　1問・採点外','check('+n+')'):'')
}
function whole(n,i){
 stop()
 if(i!==2)list(n).filter(r=>r.audioId===track(n,i)).forEach(expose)
 let a=player=new Audio(src(track(n,i)))
 a.controls=true;a.style.width='100%'
 $('#long')?.remove();a.id='long';root.prepend(a)
 a.play().catch(()=>{if(a===player)msg.textContent='音声を読み込めませんでした'})
}
function dialog(n){
 let [q,...answers]=talks[n-1]
 view('<small>CONVERSACIÓN　/　'+pad(n)+'</small><h1>'+q+'</h1><div id="answer">'+mix(answers).map(a=>btn(a,'pick('+n+','+answers.indexOf(a)+')')).join('')+'</div>'+btn('課に戻る','lesson('+n+')'))
 whole(n,2)
}
function pick(n,i){
 $('#answer').innerHTML='<p class="hint">'+(i?'もう一度聞いてみよう。':'正解。')+'　'+talks[n-1][1]+'</p>'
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
let cards=[],book=window.book||[],files={},queue=[],player,dispose,current,mode,assist,answered,options,played,session
function stop(){if(player){player.pause();player=null}if(dispose){dispose();dispose=null}msg.textContent=''}
function view(html){stop();root.innerHTML=html;scrollTo(0,0)}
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
const stat=(r,m)=>S.stats[r.id+m]||{}
function reviews(boss=false){
 const used=new Set(),q=[]
 for(let r of cards.filter(seen))for(let m of ['write','ear']){
  let z=stat(r,m)
  if(m==='ear'&&(!audioOK(r)||cards.filter(seen).length<2))continue
  if(boss?z.passed:((z.due??S.seen[r.id]+1)<=day()||z.wrong||m==='write'&&S.star[r.id]))
   q.push({r,m,rank:z.wrong?0:S.star[r.id]?1:2,due:z.due||0})
 }
 return mix(q).sort((a,b)=>a.rank-b.rank||a.due-b.due).filter(({r,m})=>{let t=r.l+r.topic+m;if(used.has(t))return false;used.add(t);return true}).slice(0,8)
}
function home(){
 let n=cards.find(r=>!seen(r))?.l||S.lesson||1,rev=reviews(),boss=reviews(true)
 view('<div class="hero"><div class="wave">'+[16,32,55,36,70,90,55,30,48,68,42,28,14].map(h=>'<i style="height:'+h+'%"></i>').join('')+'</div><small>LECCIÓN '+pad(n)+'　 /　見本 '+cards.filter(seen).length+' of '+cards.length+'</small><h1>'+lessons[n-1]+'</h1>'+btn('学習する　→','lesson('+n+')','')+'</div>'+
 (S.resume?btn('中断した練習を再開','resume()','wide cta'):'')+
 bar(btn('おさらい　'+rev.length,'review(false)',''),btn('移動中の復習','travel()',''))+
 (boss.length?btn('ボス戦　'+boss.length+'問','review(true)'):'')+
 (book.length?'':'<p class="hint">会話と追加例文を利用できます。原音での穴埋めには下から ECO-book.json を一度選んでください。</p>')+'<details><summary>教材と記録　｜　音声 '+cards.filter(audioOK).length+' 文</summary>原音は自動参照。私用教材JSONは初回のみ選択。追加音声はID名のMP3。<input type="file" accept=".json,.mp3" multiple onchange="importFiles(this.files)"><p>後日の初回・無補助正解</p>'+['write','ear'].map(m=>{let a=S.log.filter(z=>z.m===m&&z.test);return (m==='write'?'入力 ':'聴解 ')+a.filter(z=>z.ok).length+' / '+a.length}).join('　')+'<p>移動中の再生 '+Object.values(S.heard).reduce((a,b)=>a+b,0)+'回</p></details><h2>レッスン</h2>'+
 lessons.map((title,i)=>btn('<span class="num">'+pad(i+1)+'</span>'+title+'<small>'+list(i+1).filter(seen).length+' / '+list(i+1).length+'　›</small>','lesson('+(i+1)+')','row')).join(''))
}
function lesson(n){
 S.lesson=n;save()
 let a=list(n),u=a.find(r=>!seen(r))||a[0]
 view('<small>LECCIÓN '+pad(n)+'</small><h1>'+lessons[n-1]+'</h1>'+btn('見本から始める　→','show('+cards.indexOf(u)+')','wide cta')+bar(btn('穴埋め','drill('+n+',false)',''),btn('聞き取り','drill('+n+',true)',''))+shelf(n)+a.map(r=>btn('<span class="num">'+(S.star[r.id]?'★':seen(r)?'✓':'·')+'</span>'+esc(r.topic)+'<small>'+(audioOK(r)?'▶ 音声':'文字')+'　›</small>','show('+cards.indexOf(r)+')','row')).join(''))
}
function full(r){return '<div lang="es" class="es">'+esc(r.a)+'<mark>'+esc(r.b)+'</mark>'+esc(r.c)+'</div><p>'+esc(r.ja)+'</p><div class="hint">'+esc(r.why)+'</div>'}
const cache=new Map()
async function listen(r,slow=false){
 if(!audioOK(r))return
 if(player)player.pause()
 const a=player=new Audio()
 let url=src(r.audioId)
 if(url.startsWith(path)&&location.protocol!=='file:'){
 try{
 if(!cache.has(url)){
 const response=await fetch(url)
 if(!response.ok)throw Error()
 const blob=await response.blob()
 if(player!==a)return
 cache.set(url,URL.createObjectURL(blob))
 }
 url=cache.get(url)
 }catch{if(player===a)msg.textContent='原音を読み込めませんでした';return}
 }
 a.src=url
 a.playbackRate=slow?.8:1
 a.currentTime=r.startMs/1000; a.onloadedmetadata=()=>{a.currentTime=r.startMs/1000}
 a.onplaying=()=>{let poll=()=>{if(player!==a||a.paused)return;if(a.currentTime*1000>=r.endMs-15)a.pause();else setTimeout(poll,15)};poll()}
 a.ontimeupdate=()=>{if(a.currentTime*1000>=r.endMs-25)a.pause()}
 a.onplay=()=>{if(player!==a)a.pause()}
 a.play().catch(e=>{if(a===player&&e.name!=='AbortError')msg.textContent='音声を再生できません。再試行してください。'})
}
function expose(r){S.exposed??={};S.exposed[r.id]=day();save()}
function show(i){
 let r=current=cards[i],next=cards[i+1]
 S.seen[r.id]??=day();expose(r)
 view('<small>見本　 /　'+esc(r.topic)+'</small><section class="box">'+full(r)+(audioOK(r)?bar(btn('▶ 原速','listen(current)',''),btn('0.8 ×','listen(current,true)','')):'<p>追加音声待ち</p>')+'</section>'+btn('この文を練習','single()','wide cta')+bar(btn('課に戻る','lesson('+r.l+')',''),next?.l===r.l?btn('次の見本 →','show('+(i+1)+')',''):btn('まとめ練習','drill('+r.l+',false)','')))
 listen(r)
}
function single(){begin([{r:current,m:'write'}],'single')}
function drill(n,ear){if(ear&&cards.filter(seen).length<2){msg.textContent='見本を2文以上確認してください';return}begin(mix(list(n).filter(r=>seen(r)&&(!ear||audioOK(r)))).slice(0,8).map(r=>({r,m:ear?'ear':'write'})),'practice')}
function review(b){begin(reviews(b),b?'boss':'review')}
function begin(q,type){
 if(!q.length){msg.textContent='対象がありません。先に見本を確認してください。';return}
 session=type;queue=q;ask()
}
function resume(){
 let q=S.resume.q.map(([id,m,a])=>({r:cards.find(x=>x.id===id),m,a})).filter(t=>t.r&&(t.m!=='ear'||audioOK(t.r)))
 begin(q,S.resume.type)
}
function remember(){S.resume=queue.length?{type:session,q:queue.map(t=>[t.r.id,t.m,t.a])}:null;save()}
function ask(){
 if(!queue.length){remember();view('<h1>練習終了</h1><p>今回の復習を終えました。</p>'+btn('ホームへ','home()'));return}
 let t=queue[0],r=current=t.r;mode=t.m;assist=!!t.a;answered=played=false;remember()
 let ear=mode==='ear'
 view('<small>'+(session==='boss'?'ボス戦':ear?'聞き取り':'見本の復元')+'　残り '+queue.length+'</small><section class="box" id="task">'+(ear?'<p>聞こえた文の意味を選んでください。</p>'+bar(btn('▶ 聞く','hear(false)',''),btn('0.8 ×','hear(true)',''))+'<div id="choices"></div>':'<div class="es">'+esc(r.a)+' ____ '+esc(r.c)+'</div>'+esc(r.ja)+'<form onsubmit="grade($(\'input\').value);return false"><input lang="es" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="空欄を入力"><div class="keys">'+[...'áéíóúüñ'].map(x=>'<button type="button" onclick="letter(this)">'+x+'</button>').join('')+'</div><button class="wide cta">答え合わせ</button></form>'+bar(btn('ヒント','help()',''),btn('選択式','choose()',''))+'<div id="choices"></div>')+'</section>'+btn('保留して次へ','advance()'))
}
function letter(b){let e=$('input');e.setRangeText(b.textContent,e.selectionStart,e.selectionEnd,'end');e.focus()}
function aid(){assist=queue[0].a=true;remember()}
function help(){aid();msg.textContent=current.b[0]+'…　'+current.why}
function choose(){
 let ear=mode==='ear',field=ear?'ja':'b'
 if(!ear)aid()
 let alt=[...new Set(cards.filter(x=>seen(x)&&x[field]!==current[field]).map(x=>x[field]))]
 if(!alt.length){msg.textContent='別の見本も確認すると選択肢が増えます。';return}
 let z=stat(current,mode)
 options=mix(ear&&z.options?.every(id=>cards.some(r=>r.id===id))?z.options.map(id=>cards.find(r=>r.id===id).ja):[current[field],...mix(alt).slice(0,2)])
 $('#choices').innerHTML=options.map((x,i)=>btn(esc(x),'grade(options['+i+'],true)')).join('')
}
function hear(slow){
 if(played||slow)aid()
 if(!played){queue[0].a=true;remember()}
 played=true;listen(current,slow);choose()
}
const norm=s=>s.normalize('NFC').toLowerCase().trim().replace(/\s+/g,' ')
function grade(val,choice=false){
 if(answered||!val.trim())return
 let r=current,m=mode,k=r.id+m,z=stat(r,m),d=day(),answer=m==='ear'?r.ja:r.b,ok=norm(val)===norm(answer)
 const bare=s=>norm(s).normalize('NFD').replace(/\u0301/g,'')
 if(!ok&&bare(val)===bare(answer)){aid();msg.textContent='アクセントを確認してもう一度';return}
 answered=true
 let test=!assist&&S.seen[r.id]<d&&S.exposed?.[r.id]!==d&&z.last!==d&&session!=='boss'
 if(m==='ear'&&!z.options)z.options=options.map(v=>cards.find(r=>r.ja===v).id)
 if(test&&ok){z.passed=true;z.interval=Math.min(90,(z.interval||1)*2);z.due=d+z.interval}
 if(!ok){z.wrong=true;if(session!=='boss'){z.interval=1;z.due=d+1}if(!queue[0].retry&&queue.length>1)queue.splice(2,0,{r,m,a:true,retry:true})}
 else {z.wrong=false;if(m==='write'&&!assist)delete S.star[r.id]}
 z.last=d;S.stats[k]=z;S.log.push({id:r.id,m,d,ok,test,assist,session});expose(r)
 view('<section class="box"><b>'+(ok?'正解':'見本を確認')+'</b>'+(!ok?'<p>あなた　'+esc(val)+'<br>見本　'+esc(answer)+'</p>':'')+full(r)+'</section>'+btn('次へ →','advance()','wide cta')+btn('課に戻る','exitTask()'))
 listen(r);queue.shift();remember()
}
function exitTask(){lesson(current.l)}
function advance(){if(!answered){if(played)expose(current);queue.shift()};ask()}
function travel(){
 view('<div id="travel"></div>')
 dispose=mountEcoTravel($('#travel'),{utterances:cards.filter(audioOK),learnedIds:new Set(cards.filter(seen).map(r=>r.id)),loadAudio,savedIds:Object.keys(S.star),onSave(id,a){if(a)S.star[id]=1;else delete S.star[id];save()},onListen(id){S.heard[id]=(S.heard[id]||0)+1;expose({id})}})
}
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
init()
db().then(conn=>{
 const req=conn.transaction('data').objectStore('data').openCursor()
 req.onsuccess=()=>{
 let c=req.result
 if(!c){if(Object.keys(files).length||book!==window.book&&book.length)init();return}
 if(c.key==='book')book=c.value
 else{let {file,ms}=c.value;files[c.key]=Object.assign(file,{ms,url:URL.createObjectURL(file)})}
 c.continue()
 }
}).catch(()=>msg.textContent='端末への教材保存は利用できません。')
