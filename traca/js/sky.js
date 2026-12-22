/* ¡TRACA! — one clock for launch, burst, trails and sound. */
(function(){
  'use strict';
  const cv=document.getElementById('sky'), sky2d=cv.getContext('2d');
  let cx=sky2d, rand=Math.random;   /* 夜空に残る花火（still）を描くあいだだけ、別の画用紙と決まった乱数に替える */
  const SHAPES=['peony','kiku','ring','palm','double','willow'], RARE=['heart','star','smile'];
  const rnd=(a,b)=>a+rand()*(b-a), pick=a=>a[Math.floor(rand()*a.length)];
  const solo=['kiku','peony','willow','double'];
  const lite=navigator.connection?.saveData || navigator.deviceMemory<4;
  const reduced=()=>!!window.TR?.C.S.set.calm;
  const R=Sfx.raw, gold='#ffbb56', ivory='#fff1b9';
  let glow, raf=0, W,H, shells=[], lastBang=-Infinity;
  function prepare(){
    if(lite || !window.WebGL2RenderingContext) return;
    const layer=document.createElement('canvas');
    const gl=layer.getContext('webgl2',{alpha:true,antialias:false,powerPreference:'low-power',failIfMajorPerformanceCaveat:true});
    if(!gl) return;
    import('./glow.js?v=4').then(m=>{
      glow=m.createGlow(layer,gl);
      layer.id='glow'; layer.setAttribute('aria-hidden','true'); cv.after(layer);
      layer.addEventListener('webglcontextlost',()=>{glow=null;layer.remove();});
    }).catch(()=>layer.remove());
  }
  window.addEventListener('load',()=> (window.requestIdleCallback||setTimeout)(prepare));
  function outline(k) {
    var out = [], i, a;
    if (k === 'heart') for (i = 0; i < 64; i++) { a = i / 64 * 6.283; out.push([Math.pow(Math.sin(a), 3), -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16]); }
    if (k === 'star') for (i = 0; i < 70; i++) { var t = i / 7, e = Math.floor(t), f = t - e, p = pt(e), q = pt(e + 1); out.push([p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]); }
    if (k === 'smile') { for (i = 0; i < 48; i++) { a = i / 48 * 6.283; out.push([Math.cos(a), Math.sin(a)]); } for (i = 0; i <= 14; i++) { a = 0.5 + i / 14 * 2.14; out.push([Math.cos(a) * 0.58, Math.sin(a) * 0.58]); } for (i = 0; i < 5; i++) { out.push([-0.34, -0.36 + i * 0.05]); out.push([0.34, -0.36 + i * 0.05]); } }
    return out;
    function pt(e) { var r = e % 2 ? 0.45 : 1.05, an = e * Math.PI / 5 - Math.PI / 2; return [Math.cos(an) * r, Math.sin(an) * r]; }
  }
  const sprites=new Map();
  function halo(x,y,r,c,f){
    if(!sprites.has(c)){
      const tile=document.createElement('canvas'); tile.width=tile.height=80;
      const g=tile.getContext('2d'), grad=g.createRadialGradient(40,40,0,40,40,40);
      grad.addColorStop(0,'#fffde6'); grad.addColorStop(.14,c+'cc');
      grad.addColorStop(.42,c+'47'); grad.addColorStop(1,c+'00');
      g.fillStyle=grad; g.fillRect(0,0,80,80); sprites.set(c,tile);
    }
    cx.globalAlpha=Math.min(1,f); cx.drawImage(sprites.get(c),x-r,y-r,2*r,2*r);
  }
  function stars(k,cols,small){
    const list=[], special=RARE.includes(k), willow=k==='willow';
    function add(x,y,z,c,scale=1){
      list.push({x:x*scale,y:y*scale,z,c,phase:rnd(0,6.28),
        life:(small ? .35:willow?1.85:1.23)*rnd(.78,1.13)});
    }
    if(special) outline(k).forEach(([x,y],i)=>add(x,y,0,i%3?cols[0]:ivory));
    else {
      const count=small?12:k==='palm'?21:k==='ring'||k==='double'?66:lite?76:122;
      const spin=rnd(0,6.28);
      for(let i=0;i<count;i++){
        const ring=k==='ring'||k==='double'||k==='palm';
        const z=ring?0:1-2*(i+.5)/count, r=Math.sqrt(1-z*z);
        const a=spin+(ring?i/count*2*Math.PI:i*2.399963);
        const c=willow||k==='palm'?pick([gold,'#ffdb87',ivory]):cols[i%cols.length];
        add(Math.cos(a)*r,Math.sin(a)*r,z,c,ring?rnd(.97,1.03):rnd(.9,1.04));
      }
      if(k==='double'||k==='peony'||k==='kiku'){
        for(let i=0;i<34;i++){
          const a=i*2.4, r=.46*Math.sqrt(1-((i-16.5)/17)**2);
          add(r*Math.cos(a),r*Math.sin(a),0,i%3?gold:ivory);
        }
      }
    }
    return list;
  }
  function launch(s,u){
    const y=s.y+(s.y0-s.y)*(1-u)**1.65, x=s.x+(s.x0-s.x)*(1-u)**2;
    for(let i=1;i<25;i++){
      const v=u-i*.013;
      if(v<0) break;
      halo(s.x+(s.x0-s.x)*(1-v)**2+Math.sin(i*12+v*44)*i*.14,
           s.y+(s.y0-s.y)*(1-v)**1.65,3-i*.08,gold,(1-i/25)*.85);
    }
    halo(x,y,15,gold,.54); halo(x,y,5,ivory,1);
  }
  function burst(s,t){
    const calm=s.calm, fall=s.k==='willow'? .45:.24;
    const span=s.k==='willow' ? .52:s.k==='palm' ? .36:s.k==='peony' ? .095:.22;
    if(t<.24 && !calm && !s.small) halo(s.x,s.y,s.r*.85,ivory,.95*(1-t/.24)**3);
    const age=calm ? .58:t;
    const n=calm?0:lite||shells.length>5?3:7;
    const speeds=[],drops=[];
    for(let j=0;j<=n;j++){
      const v=Math.max(0,age-j*span/(n || 1));
      speeds.push(s.r*(1-Math.exp(-3.35*v)));
      drops.push(s.r*fall*v**2);
    }
    for(const p of s.stars){
      if(t>=p.life) continue;
      const f=Math.min(1,(1-t/p.life)*3);
      const flicker=t>.48 ? .72+.28*Math.sin(t*38+p.phase):1;
      const scale=1/(1-.14*p.z*speeds[0]/s.r);
      const x=s.x+p.x*speeds[0]*scale,y=s.y+p.y*speeds[0]*scale+drops[0];
      let px=x,py=y;
      cx.strokeStyle=p.c;
      for(let j=1;j<=n;j++){
        const d=speeds[j]/(1-.14*p.z*speeds[j]/s.r);
        const tx=s.x+p.x*d,ty=s.y+p.y*d+drops[j];
        cx.globalAlpha=f*(1-j/(n+1))**1.6*.9;
        cx.lineWidth=(s.k==='palm'?2.4:1.2)*scale*(1-.55*j/n);
        cx.beginPath(); cx.moveTo(px,py); cx.lineTo(tx,ty); cx.stroke();
        if(j%2===0 && p.phase<2.6 && t>.18 && age>j*span/n)
          halo(tx+Math.sin(p.phase*j)*j*.48,ty+j*.55,1.7,ivory,f*flicker*.8);
        px=tx; py=ty;
      }
      const a=f*flicker;
      halo(x,y,4.1*scale,p.c,a);
      if(glow && !calm && !s.still) glow.add(x,y,18*scale,p.c,a);
      else if(!lite || p.phase<2) halo(x,y,8,p.c,a*.32);
    }
  }
  /* 川に映る光：横に短い線を重ねる（街の絵の映り込みと同じ描き方）。water は、川の見えている画面だけが入れる */
  let water=null;
  function ripple(s,t){
    const fade=Math.min(1,t*9)*Math.max(0,1-t/s.end)**1.3, T=s.calm?0:t;
    cx.lineWidth=1.8;
    for(let i=0;i<11;i++){
      const w=s.r*(.42-.022*i)*(.72+.28*Math.sin(T*6+i*2.1)), x=s.x+Math.sin(T*3+i*1.7)*4;
      cx.strokeStyle=s.cols[i%s.cols.length]; cx.globalAlpha=fade*.62*(1-i/12);
      cx.beginPath();
      cx.moveTo(Math.max(water.x0,x-w),water.y+water.h*(i+.4)/11); cx.lineTo(Math.min(water.x1,x+w),water.y+water.h*(i+.4)/11);
      cx.stroke();
    }
  }
  /* 夜空に残る花火：打ち上げと同じ形を、開いたところで止めて1枚に描く。r＝半径(px)。同じ seed なら、いつも同じ姿 */
  const kept=new Map();
  function still(o){
    const key=[o.seed,o.shape,o.r,o.cols].join('|');
    if(kept.has(key)) return kept.get(key);
    const el=document.createElement('canvas'), d=Math.min(devicePixelRatio||1,2), side=Math.round(o.r*2.5), v=Math.max(58,o.r), k=o.r/v;
    let h=0; for(const c of String(o.seed)) h=(h*31+c.charCodeAt(0))>>>0;
    el.width=el.height=side*d; el.style.width=el.style.height=side+'px';
    cx=el.getContext('2d'); rand=()=>{h=(h*1664525+1013904223)>>>0;return h/4294967296;};
    cx.setTransform(d*k,0,0,d*k,side*d/2,side*d/2); cx.globalCompositeOperation='lighter'; cx.lineCap='round';
    const list=stars(o.shape,o.cols,false).filter((p,i)=>RARE.includes(o.shape)||o.r>30||i%2===0);
    list.forEach(p=>{p.life=9;});
    burst({still:true,x:0,y:-v*.06,r:v,k:o.shape,stars:list},.62);
    cx=sky2d; rand=Math.random;
    if(kept.size>240) kept.clear();
    kept.set(key,el);
    return el;
  }
  function frame(now){
    if(W!==innerWidth||H!==innerHeight){
      W=innerWidth; H=innerHeight;
      const d=Math.min(devicePixelRatio||1,lite?1:2,1800/Math.max(W,H));
      cv.width=W*d; cv.height=H*d; cx.setTransform(d,0,0,d,0,0);
    }
    cx.clearRect(0,0,W,H); cx.globalCompositeOperation='lighter'; cx.lineCap='round';
    shells=shells.filter(s=>{
      const age=(now-s.start)/1000,t=age-s.duration;
      if(age<0) return true;
      if(t> s.end) return false;
      if(!s.lit){
        s.lit=true;
        if(!s.small&&!s.calm && age<.1 && !s.group && !s.quick) whistle();
      }
      if(t<0) launch(s,age/s.duration);
      else {
        if(!s.open && !s.small && !s.quick && now-lastBang>85){
          lastBang=now; bang(s);
        }
        s.open=true; burst(s,t);
        if(water && !s.small) ripple(s,t);
      }
      return true;
    });
    if(glow) glow.flush();
    raf=shells.length?requestAnimationFrame(frame):0;
  }
  function shoot(o){
    if(!o.small && !o.quick && SfxOn()) warm(!!o.study);
    const w=innerWidth,h=innerHeight;
    const small=!!o.small,quick=!!o.quick,calm=reduced(),size=o.size||1;
    if(small&&calm) return;
    const x=o.x??rnd(.22,.78)*w,y=o.y??h*.2;
    const group=!quick&&document.body.classList.contains('at-done')||!quick&&document.body.classList.contains('fever');
    const k=o.shape||pick(group?SHAPES:solo);
    const r=small?18:Math.min(w*.30,h*.155,140)*Math.sqrt(size)* (group ? .84:1);
    const shell={study:!!o.study,preview:!!o.preview,x,y,x0:o.x0??x+rnd(-24,24),y0:o.y0??h,k,r,small,quick,calm,group,size,
      start:performance.now()+(o.delay||0),duration:small||calm?0:quick ? .15:group ? .49:.39,
      cols:o.cols||[gold,ivory],stars:stars(k,o.cols||[gold,ivory],small)};
    shell.end=Math.max(...shell.stars.map(p=>p.life));
    if(shells.length>=16) shells.shift();
    shells.push(shell);
    if(!raf) raf=requestAnimationFrame(frame);
  }
  function clear(){
    silence();
    cancelAnimationFrame(raf); raf=0; shells=[];
    cx.clearRect(0,0,innerWidth,innerHeight);
    if(glow) glow.flush();
  }
  window.Sky={SHAPES,SOLO:solo,RARE,shoot,clear,still,river(w){water=w;},crackle(x,y,c){shoot({x,y,small:true,shape:'ring',cols:[c,ivory]});}};
  document.addEventListener('visibilitychange',()=>{if(document.hidden) clear();});
  function whistle(){
    R.play(t=>{
      R.noise(t,.42,.095,900,3400);
      for(let i=0;i<5;i++) R.tone(610+i*155,t+i*.057,.18,'sine',.033+i*.004,930+i*155);
    });
  }
  // 約120m先。開花を描いたフレームから音の伝播時間を数える。
  const travel = 120 / 343;
  const active = new Set(), bank = [], studyBank = [];
  function silence(){
    for(const src of active) src.stop();
    active.clear();
    lastBang = -Infinity;
  }
  // 大輪の芯、散開する小さな破裂、夜空に残る反射を一度だけ合成。
  function makeReport(ctx){
    const sr=24000, n=sr*2.5, frames=n+Math.round(.38*sr), buffer=ctx.createBuffer(2,frames,sr);
    const L=buffer.getChannelData(0), Rch=buffer.getChannelData(1), tau=Math.PI*2;
    const family=rnd(.963,1.037);
    let bass=0, body=0, air=0, edge=0, sub=0;
    for(let i=0;i<n;i++){
      const t=i/sr, w=rnd(-1,1);
      edge+=.76*(w-edge); air+=.27*(w-air); body+=.067*(w-body);
      bass+=.035*(body-bass); sub+=.009*(bass-sub);
      const phase=tau*family*(39*t+.72*(1-Math.exp(-59*t))+1.7*(1-Math.exp(-10*t)));
      const impact=.69*(edge-air)*Math.exp(-58*t)+1.48*(air-body)*Math.exp(-19*t);
      const rolling=3.2*(body-bass)*Math.exp(-6.2*t)+5.8*(bass-sub)*Math.exp(-3.35*t);
      const depth=(.98*Math.sin(phase)+.26*Math.sin(phase*2.046)+.145*Math.sin(phase*3.08))*Math.exp(-4.8*t);
      L[i]=Rch[i]=Math.min(1,i/14)*(impact+rolling+depth);
    }
    // 火の粉ごとに帯域・広がり・余韻を変える。
    function spark(at,pan,level,scale){
      const start=Math.round(sr*at), length=Math.ceil(sr*.046*scale);
      const low=rnd(.065,.19)/scale, high=Math.min(.97,rnd(.43,.88)/scale);
      const gl=level*Math.sqrt(1-pan), gr=level*Math.sqrt(1+pan);
      const skew=Math.round(9*pan), pulse=rnd(400,920)/scale;
      let a=0,b=0,c=0,fast=1,slow=1,snap=1;
      const dt=1/(sr*scale), df=Math.exp(-299*dt), ds=Math.exp(-116*dt), dp=Math.exp(-720*dt);
      const len=Math.round(.007*sr*scale);
      for(let k=0;k<length && start+k<n-12;k++){
        const w=rnd(-1,1);
        a+=high*(w-a); b+=low*(a-b); c+=.055*(b-c);
        const x=(a-b)*fast+1.53*(b-c)*slow
                 +(k<len ? .29*Math.sin(tau*pulse*k/sr)*snap : 0);
        fast*=df; slow*=ds; snap*=dp;
        L[start+k]+=gl*x; Rch[start+k-skew]+=gr*x;
      }
    }
    for(let j=0;j<22;j++){
      const at=.22+Math.pow(rnd(0,1),1.21)*.88, pan=rnd(-.78,.78);
      const v=rnd(.15,.35)*Math.exp(-.64*at);
      for(let k=0;k<7;k++){
        const lag=-.096*Math.log(Math.max(.001,rnd(0,1)));
        spark(at+lag,pan+rnd(-.15,.15),v*rnd(.21,1.19),rnd(.66,1.46));
      }
    }
    for(let j=0;j<270;j++){
      const t=rnd(.24,1.68);
      spark(t,rnd(-.8,.8),rnd(.012,.107)*Math.exp(-1.24*(t-.45)),rnd(.61,1.3));
    }
    for(let j=0;j<22;j++){
      const t=rnd(.30,1.24);
      spark(t,rnd(-.57,.57),rnd(.25,.52)*Math.exp(-.88*(t-.42)),rnd(1.04,1.85));
    }
    // 遅い反射ほど高域を丸め、左右の到達時間を少しずらす。
    for(const [delay,amp,cut] of [[.043,.23,.36],[.087,.31,.43],[.131,.25,.33],[.211,.2,.29],[.332,.16,.25],[.49,.14,.19],[.683,.092,.13]]){
      const dl=Math.round(sr*delay*rnd(.94,1.06)), dr=Math.round(sr*delay*rnd(.94,1.06));
      let a=0,b=0;
      for(let i=Math.max(dl,dr);i<n;i++){
        a+=cut*(Rch[i-dl]-a); b+=cut*(L[i-dr]-b);
        L[i]+=amp*a; Rch[i]+=amp*b;
      }
    }
    let peak=0;
    for(const ch of [L,Rch]) for(let i=0;i<n;i++){
      ch[i]=Math.tanh(ch[i]*1.07)*Math.min(1,(n-i)/5400);
      peak=Math.max(peak,Math.abs(ch[i]));
    }
    for(const ch of [L,Rch]) for(let i=0;i<n;i++) ch[i]*=.92/peak;
    // 遠方から一度だけ戻る反射。近接した到達を重ね、はっきりした反復音にしない。
    const echoL=new Float32Array(frames), echoR=new Float32Array(frames);
    for(const [left,right,amp] of [[.582,.611,.28],[.632,.671,.48],[.68,.648,1],[.704,.731,.62],[.762,.731,.31],[.829,.791,.17]]){
      const dl=Math.round(left*sr), dr=Math.round(right*sr);
      let fl=0,fr=0,sl=0,ss=0;
      for(let i=0;i<n;i++){
        fl+=.082*((L[i]*.74+Rch[i]*.26)-fl);
        fr+=.076*((Rch[i]*.74+L[i]*.26)-fr);
        sl+=.006*(fl-sl); ss+=.006*(fr-ss);
        const t=i/sr, env=Math.min(1,t/.036)*Math.exp(-1.15*t);
        if(i+dl<frames) echoL[i+dl]+=(fl-.60*sl)*amp*env;
        if(i+dr<frames) echoR[i+dr]+=(fr-.60*ss)*amp*env;
      }
    }
    for(let i=0;i<frames;i++){
      const wet=.132*Math.min(1,(frames-1-i)/(sr*.26));
      L[i]+=wet*echoL[i]; Rch[i]+=wet*echoR[i];
    }
    return buffer;
  }
  // 文ができたときの小さな花火。短い胴鳴りに、音高のない火の粉を重ねる。
  function makeStudyReport(ctx){
    const sr=24000, n=Math.round(sr*.62), buffer=ctx.createBuffer(2,n,sr);
    const L=buffer.getChannelData(0), Rch=buffer.getChannelData(1);
    let f=0,b=0,l=0, peak=0;
    for(let i=0;i<n;i++){
      const t=i/sr,w=rnd(-1,1);
      f+=.26*(w-f); b+=.081*(w-b); l+=.012*(w-l);
      const attack=(f-b)*.64*Math.exp(-48*t);
      const body=(b-l)*1.3*Math.exp(-22*t)+l*.85*Math.exp(-11*t);
      L[i]=Rch[i]=(attack+body)*Math.min(1,i/44);
    }
    for(let j=0;j<8;j++){
      const d=rnd(.044,.092)+Math.pow(j/7,1.7)*rnd(.092,.205), k0=Math.round(d*sr);
      const gain=rnd(.105,.285)*Math.exp(-3*d), pan=rnd(-.65,.65), soften=rnd(.16,.36);
      let a=0,b=0;
      for(let i=0;i<sr*.072 && i+k0<n;i++){
        const t=i/sr,w=rnd(-1,1);
        a+=soften*(w-a); b+=.055*(a-b);
        const x=(a-b)*Math.exp(-92*t)*gain*Math.min(1,i/9);
        L[k0+i]+=x*(1-pan); Rch[k0+i]+=x*(1+pan);
      }
    }
    for(const [dl,dr,g] of [[.039,.053,.17],[.078,.097,.125],[.154,.138,.075]]){
      const il=Math.round(dl*sr),ir=Math.round(dr*sr);
      let a=0,b=0;
      for(let i=Math.max(il,ir);i<n;i++){
        a+=.19*(Rch[i-il]-a); b+=.165*(L[i-ir]-b);
        L[i]+=g*a; Rch[i]+=g*b;
      }
    }
    for(const c of [L,Rch]) for(let i=0;i<n;i++){
      c[i]*=Math.min(1,(n-i-1)/(sr*.12));
      peak=Math.max(peak,Math.abs(c[i]));
    }
    if(peak) for(const c of [L,Rch]) for(let i=0;i<n;i++) c[i]*=.48/peak;
    return buffer;
  }
  function warm(study){
    const ctx=R.ctx();
    const pool=study ? studyBank : bank;
    if(ctx && pool.length<3) pool.push(study ? makeStudyReport(ctx) : makeReport(ctx));
  }
  function bang(s){
    R.play(now=>{
      const ctx=R.ctx();
      const study=!!s.study && !s.preview && !s.group, pool=study ? studyBank : bank;
      if(!pool.length) warm(study);
      const src=ctx.createBufferSource(), gain=ctx.createGain();
      const at=now+travel;
      src.buffer=pick(pool);
      src.playbackRate.value=rnd(.97,1.03)*(s.size>1.45 ? .92:1);
      const level=s.group ? .54 : s.size>1.45 ? 1.12 : .96;
      gain.gain.setValueAtTime(level,at);
      if(!s.group && !s.preview){
        gain.gain.setValueAtTime(level,at+.32);
        gain.gain.exponentialRampToValueAtTime(level*.18,at+.49);
      }
      src.connect(gain); gain.connect(R.out());
      active.add(src); src.onended=()=>active.delete(src);
      src.start(at);
    });
  }
  const PENTA=[0,2,4,7,9,12,14,16,19];
  window.Snd={
    tap(){R.play(t=>R.tone(880,t,.05,'triangle',.14));},
    next(){R.play(t=>{R.tone(660,t,.07,'triangle',.13);R.tone(990,t+.05,.08,'triangle',.1);});},
    ok(combo){
      R.buzz(14);
      R.play(t=>{
        const k=PENTA[Math.min(combo,6)];
        R.tone(R.hz(k),t,.16,'triangle',.17);
        R.tone(R.hz(k+7),t+.055,.26,'sine',.11);
      });
    },
    /* 組み立ての1語：指がふれた瞬間に鳴り、語が進むほど音が上がる。小さな花火も開いたあとに音が届く */
    word(i){
      R.buzz(8);
      R.play(t=>{
        const k=[0,2,4,7,9][i%5]+12*Math.floor(Math.min(i,12)/5);
        R.tone(R.hz(k),t,.14,'triangle',.24); R.tone(R.hz(k+12),t,.1,'sine',.08);
        if(window.Voice&&Voice.on()) return;   /* 音声を聞いている間は、破裂音を重ねない */
        R.noise(t+.15+travel,.045,.13,3400,900);
      });
    },
    half: function () { R.buzz(10); R.play(function (t) { R.tone(R.hz(4), t, 0.12, 'triangle', 0.28); }); },
    ng: function () { R.buzz([30, 40, 30]); R.play(function (t) { R.tone(210, t, 0.2, 'triangle', 0.3, 120); R.noise(t, 0.25, 0.16, 900, 200); }); },
    pop: function () { R.play(function (t) { R.noise(t, 0.05, 0.6, 3200, 900); R.tone(300, t, 0.06, 'square', 0.12, 90); }); },
    fever(){ R.buzz([20,40,20]); R.play(t=>[0,4,7,12,16,19].forEach((n,i)=>R.tone(R.hz(n),t+i*.06,.34,'triangle',.12))); },
    grand(){ R.buzz([20,40,20]); R.play(t=>[0,7,12,16,19].forEach((n,i)=>R.tone(R.hz(n),t+i*.05,.36,'sine',.16))); }
  };
})();
