/* ¡TRACA! — 例文の音声
 *  Voice … カードの練習中の再生（WebAudio。iPhone の消音モードでも鳴る engine/js/audio.js の出口を使う）。速さは、声の高さを変えない伸び縮み（stretch）
 *  Ride  … 再生盤（聞く・シャドウイング・移動中で共通）。文を1本の音声にまとめて <audio> で流す（画面を消しても文のあいだのタイマーに頼らず進む）。
 *          まとめる処理は ECO（eco/travel.js の makeTrack）、1文のくり返し・速さ・少し前からの再開は CHARLA（charla/js/app.js）から */
(function () {
  'use strict';
  var bytes = {}, bufs = {}, cur = null, tok = 0, rate = 1;
  /* 録り直した音声は、端末に残った古い音声を使わないように番号を付ける。次に差し替えるときは、ここに足す */
  var NEW = { 2: '13t10 13t11 13t12 13t13 02t08 09t04 14t13 t14 t29 04t06 10t15 03t14 04t17 t03 t06 t20 t22 t27', 3: '19t20 22t24 22t30 23t20 24t20 28t21 23t25', 4: '30t16', 5: 'XR03C2 XR03C3 XR03C4 XR03C5 XR03M1 XR03M2 XR03M3 XR03M4', 6: 'XT20C1 XT20C2 XT20C3 XT20C4 XT20M2 XT20M3 XT20M4 XT13C3 XR13C1 XR04C2 XT08C2', 7: 'XT21C1 XT20C5 XR06M3' }, VER = {};
  Object.keys(NEW).forEach(function (v) { NEW[v].split(' ').forEach(function (id) { VER[id] = v; }); });
  /* EXTRA の文には、通常課の音声をそのまま使うものがある（XT01M1 → b03）。traca/js/data-extra.js の AUDIO */
  function src(id) { var x = window.TRACA_EXTRA && TRACA_EXTRA.AUDIO[id]; if (x) id = x; return 'traca/audio/' + id + '.mp3' + (VER[id] ? '?v=' + VER[id] : ''); }
  function get(id) {
    return bytes[id] || (bytes[id] = fetch(src(id)).then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).catch(function (e) { delete bytes[id]; throw e; }));
  }
  /* 声の高さを変えずに速さだけ変える（WSOLA：波形の形が合う所をさがして、少しずつ重ねてつなぐ）。x＝Float32Array */
  function stretch(x, sr, r) {
    var H = Math.round(sr * 0.02), W = H * 2, K = Math.round(sr * 0.01), n = Math.max(1, Math.floor(x.length / r / H)), out = new Float32Array((n + 2) * H), pos = 0, i, k, d;
    for (k = 0; k < n; k++) {
      var want = Math.round(k * H * r), best = want;
      if (k) {
        var top = -Infinity;
        for (d = -K; d <= K; d += 4) {
          var a = want + d; if (a < 0) continue;
          var c = 0, e = 1e-6;
          for (i = 0; i < H; i += 4) { var v = x[a + i] || 0; c += v * (x[pos + H + i] || 0); e += v * v; }
          c /= Math.sqrt(e); if (c > top) { top = c; best = a; }
        }
      }
      for (i = 0; i < W; i++) out[k * H + i] += (x[best + i] || 0) * (k || i >= H ? 0.5 - 0.5 * Math.cos(Math.PI * i / H) : 1);
      pos = best;
    }
    return out;
  }
  function ready(ctx, id) {
    var key = id + '@' + rate, r = rate;
    if (bufs[key]) return Promise.resolve(bufs[key]);
    return get(id).then(function (b) { return ctx.decodeAudioData(b.slice(0)); }).then(function (b) {
      if (r !== 1) { var y = stretch(b.getChannelData(0), b.sampleRate, r), z = ctx.createBuffer(1, y.length, b.sampleRate); z.getChannelData(0).set(y); b = z; }
      if (Object.keys(bufs).length > 80) bufs = {};
      return (bufs[key] = b);
    });
  }
  window.Voice = {
    stretch: stretch,
    rate: function (r) { rate = r; },
    preload: function (ids) { ids.forEach(function (id) { get(id).catch(function () {}); }); },
    /* いま鳴っているか（聞き取りのじゃまをしないように、効果音を軽くするため） */
    on: function () { return !!cur; },
    stop: function () { tok++; if (cur) { try { cur.stop(); } catch (e) { /* もう止まっている */ } cur = null; } },
    /* 鳴り終わると true、途中で止めた・鳴らせないと false */
    play: function (id, delay) {
      Voice.stop();
      var my = tok;
      if (!SfxOn()) return Promise.resolve(false);
      Sfx.unlock();
      var ctx = Sfx.raw.ctx();
      if (!ctx) return Promise.resolve(false);
      return ready(ctx, id).then(function (buf) {
        if (my !== tok) return false;
        return new Promise(function (done) {
          var s = ctx.createBufferSource(), g = ctx.createGain();
          s.buffer = buf; g.gain.value = 2.6; s.connect(g); g.connect(Sfx.raw.out());
          /* 音が起きられない端末でも、画面が止まらないように */
          var guard = setTimeout(function () { done(my === tok); }, ((delay || 0) + buf.duration + 0.8) * 1000);
          s.onended = function () { if (cur === s) cur = null; clearTimeout(guard); done(my === tok); };
          s.start(ctx.currentTime + (delay || 0)); cur = s;
        });
      }).catch(function () { return false; });
    }
  };

  /* ---------- 再生盤 ---------- */
  var HZ = 24000, MAXF = HZ * 900, pcms = {};   /* 1本は15分まで */
  function pcm(off, id) {
    if (pcms[id]) return Promise.resolve(pcms[id]);
    return get(id).then(function (b) { return off.decodeAudioData(b.slice(0)); }).then(function (buf) {
      var d = buf.getChannelData(0), o = new Int16Array(d.length);
      for (var i = 0; i < d.length; i++) o[i] = 32767 * Math.max(-1, Math.min(1, d[i]));
      if (Object.keys(pcms).length > 150) pcms = {};
      return (pcms[id] = o);
    });
  }
  function track(ids, rep, gap) {
    var off = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, HZ), hush = new Int16Array(Math.round(HZ * gap)), pieces = [], rows = [], frames = 0;
    return ids.reduce(function (p, id) {
      return p.then(function () { return frames > MAXF ? null : pcm(off, id).then(function (w) {
        var at = frames / HZ;
        for (var i = 0; i < rep; i++) { pieces.push(w, hush); frames += w.length + hush.length; }
        rows.push({ id: id, at: at, said: (frames - hush.length) / HZ, end: frames / HZ });
      }); });
    }, Promise.resolve()).then(function () {
      var h = new DataView(new ArrayBuffer(44));
      function tag(o, t) { for (var i = 0; i < t.length; i++) h.setUint8(o + i, t.charCodeAt(i)); }
      tag(0, 'RIFF'); h.setUint32(4, 36 + frames * 2, true); tag(8, 'WAVEfmt '); h.setUint32(16, 16, true); h.setUint16(20, 1, true); h.setUint16(22, 1, true);
      h.setUint32(24, HZ, true); h.setUint32(28, HZ * 2, true); h.setUint16(32, 2, true); h.setUint16(34, 16, true); tag(36, 'data'); h.setUint32(40, frames * 2, true);
      return { rows: rows, blob: new Blob([h].concat(pieces), { type: 'audio/wav' }), sec: frames / HZ };
    });
  }
  var au = null, url = '', rows = [], at = 0, said = false, one = false, speed = 1, cb = null, run = 0, raf = 0, paused = -1;
  function tell(pass) { if (cb) cb({ i: at, id: rows[at] && rows[at].id, paused: au.paused, pass: !!pass }); }
  function move(i) {
    if (i === at) return;
    at = i; said = false;
    if ('mediaSession' in navigator && window.MediaMetadata) try { navigator.mediaSession.metadata = new MediaMetadata({ title: TRACA.SENT[rows[i].id].es, artist: TRACA.SENT[rows[i].id].ja, album: '¡TRACA!' }); } catch (e) { /* 非対応 */ }
  }
  function seek(i) {
    var u = url, t = rows[i].at;
    move(i); said = false; paused = -1;
    function go() { if (u === url) au.currentTime = t; }
    /* 一度も鳴らしていない iPhone は、まだ音声を読んでいない。読めてから頭出しする */
    if (au.readyState < 1) au.addEventListener('loadedmetadata', go, { once: true }); else go();
  }
  /* 画面が出ているあいだは毎フレーム、消えているあいだは timeupdate（約0.25秒ごと）で進める */
  function tick() {
    if (!rows.length || !au || au.seeking || au.readyState < 1) return;
    var t = au.currentTime, r = rows[at], i = 0;
    if (!au.paused && !said && t >= r.said - 0.02 && t < r.end) { said = true; tell(true); }
    if (one) {   /* 1文：文間の終わりで、その文の頭へ。画面が消えているときは、次の文にかからないよう少し早めに */
      if (!au.paused && (t >= r.end - (document.hidden ? 0.3 : 0.06) || t < r.at - 0.1)) { seek(at); tell(); }
      return;
    }
    rows.forEach(function (x, k) { if (x.at <= t + 0.02) i = k; });
    if (i !== at) { move(i); tell(); }
  }
  function loop() { tick(); if (au && !au.paused) raf = requestAnimationFrame(loop); }
  function onPlay() { cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); tell(); }
  function onPause() { tell(); }
  var EV = { play: onPlay, pause: onPause, timeupdate: tick };
  window.Ride = {
    /* 用意だけする（鳴らすのは、再生を押したとき：toggle か to）。最後まで行ったら先頭へもどる。
     *  o = { rep：1文を続けて流す回数, gap：文間（秒）, from：始める文, play：すぐ続きを流す（設定を変えたとき） }。fn({ i, id, paused, pass＝1文言い終えた }) */
    load: function (ids, o, fn) {
      Ride.stop();
      var my = ++run;
      au = au || new Audio();
      au.setAttribute('playsinline', ''); au.loop = true;
      try { au.preservesPitch = au.webkitPreservesPitch = au.mozPreservesPitch = true; } catch (e) { /* 非対応 */ }
      return track(ids, o.rep, o.gap).then(function (t) {
        if (my !== run) return null;
        cb = fn; rows = t.rows; at = -1; url = URL.createObjectURL(t.blob); au.src = url; Ride.rate(speed);
        Object.keys(EV).forEach(function (e) { au.addEventListener(e, EV[e]); });
        if ('mediaSession' in navigator) [['play', function () { Ride.toggle(true); }], ['pause', function () { Ride.toggle(false); }], ['previoustrack', function () { Ride.jump(-1); }], ['nexttrack', function () { Ride.jump(1); }]]
          .forEach(function (h) { try { navigator.mediaSession.setActionHandler(h[0], h[1]); } catch (e) { /* 非対応の操作 */ } });
        var i = Math.min(Math.max(0, o.from || 0), rows.length - 1);
        if (i) seek(i); else move(0);
        tell(); if (o.play) Ride.toggle(true);
        return { sec: t.sec, n: rows.length };
      });
    },
    one: function (v) { one = v; },
    rate: function (r) { speed = r; if (au) { au.defaultPlaybackRate = au.playbackRate = r; } },
    toggle: function (on) {
      if (!au || !rows.length) return;
      if (on == null ? au.paused : on) {
        /* 止めた所から続けるときは、ほんの少し前から（語の途中で止めても、語の頭から聞こえるように） */
        if (paused >= 0 && Math.abs(au.currentTime - paused) < 0.01) au.currentTime = Math.max(rows[at].at, paused - Math.max(0.15, 0.3 * Math.min(1, speed)));
        paused = -1;
        var p = au.play(); if (p) p.catch(function () {});
      } else { au.pause(); paused = au.currentTime; }
    },
    /* i 番目の文から流す */
    to: function (i) { if (!rows[i]) return; seek(i); tell(); Ride.toggle(true); },
    /* 1＝次の文／-1＝文の頭へ。頭から1秒以内なら前の文へ */
    jump: function (d) {
      if (!rows.length) return;
      if (d < 0 && au.currentTime - rows[at].at > 1) return Ride.to(at);
      Ride.to((at + d + rows.length) % rows.length);
    },
    stop: function () {
      run++; cancelAnimationFrame(raf); cb = null; rows = []; paused = -1;
      if (au && url) { au.pause(); Object.keys(EV).forEach(function (e) { au.removeEventListener(e, EV[e]); }); au.removeAttribute('src'); au.load(); URL.revokeObjectURL(url); }
      if ('mediaSession' in navigator) ['play', 'pause', 'previoustrack', 'nexttrack'].forEach(function (a) { try { navigator.mediaSession.setActionHandler(a, null); } catch (e) { /* 非対応 */ } });
      url = '';
    }
  };
})();
