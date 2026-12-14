/* ¡TRACA! — one clock for launch, burst, trails and sound. */
(function(){
  'use strict';
  const cv=document.getElementById('sky'), cx=cv.getContext('2d');
  const SHAPES=['peony','kiku','ring','palm','double','willow'], RARE=['heart','star','smile'];
  const rnd=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.floor(Math.random()*a.length)];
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
    import('./glow.js?v=3').then(m=>{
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
      if(glow && !calm) glow.add(x,y,18*scale,p.c,a);
      else if(!lite || p.phase<2) halo(x,y,8,p.c,a*.32);
    }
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
      }
      return true;
    });
    if(glow) glow.flush();
    raf=shells.length?requestAnimationFrame(frame):0;
  }
  function shoot(o){
    if(!o.small && !o.quick && SfxOn()) warm();
    const w=innerWidth,h=innerHeight;
    const small=!!o.small,quick=!!o.quick,calm=reduced(),size=o.size||1;
    if(small&&calm) return;
    const x=o.x??rnd(.22,.78)*w,y=o.y??h*.2;
    const group=!quick&&document.body.classList.contains('at-done')||!quick&&document.body.classList.contains('fever');
    const k=o.shape||pick(group?SHAPES:solo);
    const r=small?18:Math.min(w*.30,h*.155,140)*Math.sqrt(size)* (group ? .84:1);
    const shell={preview:!!o.preview,x,y,x0:o.x0??x+rnd(-24,24),y0:o.y0??h,k,r,small,quick,calm,group,size,
      start:performance.now()+(o.delay||0),duration:small||calm?0:quick ? .15:group ? .49:.39,
      stars:stars(k,o.cols||[gold,ivory],small)};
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
  window.Sky={SHAPES,SOLO:solo,RARE,shoot,clear,crackle(x,y,c){shoot({x,y,small:true,shape:'ring',cols:[c,ivory]});}};
  document.addEventListener('visibilitychange',()=>{if(document.hidden) clear();});
  function whistle(){
    R.play(t=>{
      R.noise(t,.42,.095,900,3400);
      for(let i=0;i<5;i++) R.tone(610+i*155,t+i*.057,.18,'sine',.033+i*.004,930+i*155);
    });
  }
  // 約120m先。開花を描いたフレームから音の伝播時間を数える。
  const travel = 120 / 343;
  const active = new Set(), bank = [];
  function silence(){
    for(const src of active) src.stop();
    active.clear();
    lastBang = -Infinity;
  }
  // 一度だけ合成。低い胴鳴り、短い反射音、遅れて散る火の粉。
  function makeReport(ctx){
    const sr=24000, buffer=ctx.createBuffer(1,sr*1.7,sr);
    const wave=buffer.getChannelData(0), tau=2*Math.PI;
    let lo=0,mid=0,hi=0,peak=0;
    for(let i=0;i<wave.length;i++){
      const t=i/sr, w=rnd(-1,1);
      lo+=.033*(w-lo); mid+=.14*(w-mid); hi+=.54*(w-hi);
      const phase=tau*(54*t+1.4*(1-Math.exp(-42*t)));
      const core=.51*Math.sin(phase)+.19*Math.sin(phase*2.08)+.11*Math.sin(phase*3.14);
      const thud=core*Math.exp(-8*t)+1.25*lo*Math.exp(-3.5*t);
      const attack=1.55*(mid-lo)*Math.exp(-16*t)+.84*(hi-mid)*Math.exp(-55*t);
      wave[i]=Math.min(1,i/33)*(thud+attack);
    }
    for(const [delay,gain] of [[.053,.32],[.119,.22],[.204,.13],[.366,.075]]){
      const offset=Math.round(sr*delay);
      for(let i=wave.length-1;i>=offset;i--) wave[i]+=gain*wave[i-offset];
    }
    for(const [start,count,level] of [[.19,7,.36],[.365,10,.31],[.59,8,.24],[.84,5,.15],[1.08,3,.075]]){
      for(let j=0;j<count;j++){
        const offset=Math.floor(sr*(start+j*.017+rnd(0,.014)));
        const v=level*rnd(.5,1.22), decay=rnd(65,155), pitch=tau*rnd(480,1450);
        let smooth=0;
        for(let i=0;i<sr*.12;i++){
          const t=i/sr, w=rnd(-1,1);
          smooth+=.42*(w-smooth);
          wave[offset+i]+=v*Math.exp(-decay*t)*(w-.6*smooth+.48*Math.sin(pitch*t));
        }
      }
    }
    for(let i=0;i<wave.length;i++){
      wave[i]=Math.tanh(1.45*wave[i])*Math.min(1,(wave.length-i)/1800);
      peak=Math.max(peak,Math.abs(wave[i]));
    }
    for(let i=0;i<wave.length;i++) wave[i]*=.94/peak;
    return buffer;
  }
  function warm(){
    const ctx=R.ctx();
    if(ctx && bank.length<3) bank.push(makeReport(ctx));
  }
  function bang(s){
    R.play(now=>{
      const ctx=R.ctx();
      if(!bank.length) warm();
      const src=ctx.createBufferSource(), gain=ctx.createGain();
      const at=now+travel;
      src.buffer=pick(bank);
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
