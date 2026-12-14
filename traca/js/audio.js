/* ¡TRACA! — 例文の音声
 *  Voice … 練習中の再生（WebAudio。iPhone の消音モードでも鳴る engine/js/audio.js の出口を使う）
 *  Ride  … 移動中モード。1回分を1本の音声にまとめて <audio> で流す（画面を消しても文のあいだのタイマーに頼らず進む）。
 *          まとめる処理は ECO（eco/travel.js の makeTrack）から */
(function () {
  'use strict';
  var bytes = {}, bufs = {}, cur = null, tok = 0;
  function src(id) { return 'traca/audio/' + id + '.mp3'; }
  function get(id) {
    return bytes[id] || (bytes[id] = fetch(src(id)).then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).catch(function (e) { delete bytes[id]; throw e; }));
  }
  window.Voice = {
    preload: function (ids) { ids.forEach(function (id) { get(id).catch(function () {}); }); },
    ready: function (id) { return get(id).then(function () { return true; }, function () { return false; }); },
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
      return (bufs[id] ? Promise.resolve(bufs[id]) : get(id).then(function (b) { return ctx.decodeAudioData(b.slice(0)); }).then(function (b) { return (bufs[id] = b); })).then(function (buf) {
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

  /* ---------- 移動中モード ---------- */
  var HZ = 24000, GAP = Math.round(HZ * 0.7), MAXF = HZ * 600;
  function track(ids, rep) {
    var off = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, HZ), pieces = [], rows = [], frames = 0;
    return ids.reduce(function (p, id) {
      return p.then(function () { return frames > MAXF ? null : get(id).then(function (b) { return off.decodeAudioData(b.slice(0)); }).then(function (buf) {
        var d = buf.getChannelData(0), pcm = new Int16Array(d.length + GAP);
        for (var i = 0; i < d.length; i++) pcm[i] = 32767 * Math.max(-1, Math.min(1, d[i]));
        rows.push({ id: id, at: frames / HZ });
        for (i = 0; i < rep; i++) { pieces.push(pcm); frames += pcm.length; }
      }); });
    }, Promise.resolve()).then(function () {
      var h = new DataView(new ArrayBuffer(44));
      function tag(o, t) { for (var i = 0; i < t.length; i++) h.setUint8(o + i, t.charCodeAt(i)); }
      tag(0, 'RIFF'); h.setUint32(4, 36 + frames * 2, true); tag(8, 'WAVEfmt '); h.setUint32(16, 16, true); h.setUint16(20, 1, true); h.setUint16(22, 1, true);
      h.setUint32(24, HZ, true); h.setUint32(28, HZ * 2, true); h.setUint16(32, 2, true); h.setUint16(34, 16, true); tag(36, 'data'); h.setUint32(40, frames * 2, true);
      return { rows: rows, blob: new Blob([h].concat(pieces), { type: 'audio/wav' }), sec: frames / HZ };
    });
  }
  var au = null, url = '', rows = [], at = -1, cb = null, run = 0;
  function sync() {
    if (!au || !cb) return;
    var t = au.currentTime + 0.02, i = -1;
    rows.forEach(function (r, k) { if (r.at <= t) i = k; });
    if (i !== at && i >= 0) {
      at = i;
      if ('mediaSession' in navigator && window.MediaMetadata) try { navigator.mediaSession.metadata = new MediaMetadata({ title: TRACA.SENT[rows[i].id].es, artist: TRACA.SENT[rows[i].id].ja, album: '¡TRACA!' }); } catch (e) { /* 非対応 */ }
    }
    cb({ i: at, n: rows.length, id: rows[at] && rows[at].id, paused: au.paused, p: au.duration ? au.currentTime / au.duration : 0 });
  }
  window.Ride = {
    /* 用意だけする（鳴らすのは、再生を押したとき：toggle か to）。1周したら先頭へもどる。戻り値 { sec, n：入った文の数 } */
    load: function (ids, rep, fn) {
      Ride.stop();
      var my = ++run;
      cb = fn; at = -1;
      au = au || new Audio();
      au.setAttribute('playsinline', ''); au.loop = true;
      return track(ids, rep).then(function (t) {
        if (my !== run) return null;
        rows = t.rows; url = URL.createObjectURL(t.blob); au.src = url;
        ['play', 'pause', 'timeupdate', 'seeked'].forEach(function (e) { au.addEventListener(e, sync); });
        if ('mediaSession' in navigator) [['play', function () { Ride.toggle(true); }], ['pause', function () { Ride.toggle(false); }], ['previoustrack', function () { Ride.jump(0); }], ['nexttrack', function () { Ride.jump(1); }]]
          .forEach(function (h) { try { navigator.mediaSession.setActionHandler(h[0], h[1]); } catch (e) { /* 非対応の操作 */ } });
        sync();
        return { sec: t.sec, n: rows.length };
      });
    },
    toggle: function (on) { if (!au || !au.src) return; if (on == null ? au.paused : on) { var p = au.play(); if (p) p.catch(function () {}); } else au.pause(); },
    /* i 番目の文から流す */
    to: function (i) { if (!rows[i]) return;
      var t = rows[i].at, u = url;
      function seek() { if (u !== url) return; au.currentTime = t; at = -1; sync(); }
      /* 一度も鳴らしていない iPhone は、まだ音声を読んでいない。読めてから頭出しする */
      if (au.readyState < 1) au.addEventListener('loadedmetadata', seek, { once: true }); else seek();
      Ride.toggle(true);
    },
    /* 0＝いまの文をもう一度／1＝次の文 */
    jump: function (d) { if (!rows.length) return; Ride.to((Math.max(0, at) + d) % rows.length); },
    stop: function () {
      run++;
      if (au) { au.pause(); ['play', 'pause', 'timeupdate', 'seeked'].forEach(function (e) { au.removeEventListener(e, sync); }); au.removeAttribute('src'); au.load(); }
      if (url) URL.revokeObjectURL(url);
      if ('mediaSession' in navigator) ['play', 'pause', 'previoustrack', 'nexttrack'].forEach(function (a) { try { navigator.mediaSession.setActionHandler(a, null); } catch (e) { /* 非対応 */ } });
      url = ''; rows = []; cb = null;
    }
  };
})();
