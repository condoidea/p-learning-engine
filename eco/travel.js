(() => {
  const hz = 24000;
  const gap = Math.round(hz * 0.7);

  // 画面ロック中も文ごとのタイマーや再生操作に頼らないよう、1回分を1本にする。
  async function makeTrack(rows, loadAudio) {
    const decoder = new OfflineAudioContext(1, 1, hz);
    const pieces = [];
    let source, key, frames = 0;
    for (const row of rows) {
      if (!source || row.audioId !== key) {
        key = row.audioId;
        const blob = await loadAudio(key);
        source = await decoder.decodeAudioData(await blob.arrayBuffer());
      }
      const a = Math.round(row.startMs * hz / 1000);
      const b = Math.round(row.endMs * hz / 1000);
      if (!(a >= 0 && a < b && b <= source.length)) throw Error('Invalid audio range');
      if (frames) frames += gap;
      row.at = frames / hz;
      const pcm = new Int16Array(b - a);
      const channels = Array.from({ length: source.numberOfChannels }, (_, i) => source.getChannelData(i));
      for (let i = a; i < b; i++) {
        let value = 0;
        for (const ch of channels) value += ch[i];
        pcm[i - a] = 32767 * Math.max(-1, Math.min(1, value / channels.length));
      }
      pieces.push(pcm);
      frames += pcm.length;
      if (frames > hz * 600) throw Error('Session too long');
    }
    const header = new DataView(new ArrayBuffer(44));
    const u32 = (offset, value) => header.setUint32(offset, value, true);
    const u16 = (offset, value) => header.setUint16(offset, value, true);
    const tag = (offset, text) => [...text].forEach((c, i) => header.setUint8(offset+i, c.charCodeAt(0)));
    tag(0, 'RIFF'); u32(4, 36 + frames*2); tag(8, 'WAVEfmt '); u32(16, 16);
    u16(20, 1); u16(22, 1); u32(24, hz); u32(28, hz*2);
    u16(32, 2); u16(34, 16); tag(36, 'data'); u32(40, frames*2);
    return new Blob([header, ...pieces], { type: 'audio/wav' });
  }

  // 呼び出し元で1回分を選び、読み込み済みの発話IDと音声Blobの取得関数を渡す。
  window.ecoClip = makeTrack;
  window.mountEcoTravel = function (root, { utterances, learnedIds, loadAudio, savedIds, onSave, onListen }) {
    const ids = new Set();
    const rows = [];
    for (const u of utterances) {
      if (u.pool !== 'practice' || !learnedIds.has(u.id) || ids.has(u.id)) continue;
      ids.add(u.id);
      rows.push({ ...u });
    }
    root.innerHTML = `
      <section class="eco-travel">
        <header><b>移動中の復習</b><span data-pos></span></header>
        <progress value="0" max="1" aria-label="再生位置"></progress>
        <p lang="es" data-line></p>
        <small role="status"></small>
        <button data-save aria-pressed="false">☆ あとで復習</button>
        <div><button data-back>もう一度</button><button data-play>再生</button><button data-next>次へ</button></div>
        <audio preload="auto"></audio>
      </section>`;
    const find = selector => root.querySelector(selector);
    const audio = find('audio'), play = find('[data-play]'), save = find('[data-save]');
    const back = find('[data-back]'), next = find('[data-next]'), status = find('small');
    const saved = new Set(savedIds);
    let disposed = false, url, index = -1, lastHeard = -1;
    function sync() {
      if (disposed) return;
      const t = audio.currentTime;
      const i = rows.findLastIndex(row => row.at <= t);
      if (i < 0) return;
      const row = rows[i];
      if (index !== i) {
        index = i;
        find('[data-pos]').textContent = (i+1) + ' / ' + rows.length;
        find('[data-line]').textContent = row.text || row.tokens.join(' ').replace(/ ([.,?!])/g,'$1').replace(/([¿¡]) /g,'$1');
      }
      save.setAttribute('aria-pressed', saved.has(row.id));
      save.textContent = saved.has(row.id) ? '★ 復習に追加済み' : '☆ あとで復習';
      next.disabled = i === rows.length - 1;
      play.textContent = audio.ended ? '最初から' : audio.paused ? '再生' : '一時停止';
      find('progress').value = t / audio.duration || 0;
      if (!audio.paused && !audio.seeking && lastHeard !== i) {
        lastHeard = i;
        onListen?.(row.id);
      }
    }
    async function start() {
      status.textContent = '';
      try { await audio.play(); }
      catch (e) {
        if (!disposed && e.name !== 'AbortError') status.textContent = 'もう一度、再生を押してください';
      }
    }
    function jump(i) {
      if (!rows[i]) return;
      audio.currentTime = rows[i].at;
      sync();
      start();
    }
    async function prepare() {
      for (const button of root.querySelectorAll('button')) button.disabled = true;
      status.textContent = rows.length ? '音声を準備中…' : '先に見本を聞くと、ここで復習できます';
      if (!rows.length) return;
      try {
        const blob = await makeTrack(rows, loadAudio);
        if (disposed) return;
        url = URL.createObjectURL(blob);
        audio.src = url;
        play.onclick = () => audio.paused ? start() : audio.pause();
        back.onclick = () => { sync(); jump(index); };
        next.onclick = () => { sync(); jump(index+1); };
        save.onclick = () => {
          sync();
          const id = rows[index].id;
          const add = !saved.has(id);
          try {
            onSave(id, add);
            if (add) saved.add(id); else saved.delete(id);
            status.textContent = '';
            sync();
          } catch { status.textContent = '保存できませんでした'; }
        };
        for (const event of ['play','pause','timeupdate','seeked','playing']) audio.addEventListener(event, sync);
        audio.onended = () => { sync(); status.textContent = '復習が終わりました'; };
        for (const button of [play, back, save]) button.disabled = false;
        status.textContent = '';
        sync();
      } catch {
        if (disposed) return;
        status.textContent = '音声を準備できませんでした';
        play.disabled = false;
        play.textContent = '再試行';
        play.onclick = prepare;
      }
    }
    prepare();
    return () => {
      disposed = true;
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      if (url) URL.revokeObjectURL(url);
      root.replaceChildren();
    };
  };
})();
