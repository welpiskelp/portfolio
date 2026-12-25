// Live figures. In a post, write [figure:name] on its own line.
const slider = (id, label, min, max, step, v) => `<label for="${id}">${label}: <output for="${id}"></output><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${v}"></label>`;
const wire = (el, fn) => { const ins = [...el.querySelectorAll('input')], run = () => { const words = fn(...ins.map(i => +i.value)); ins.forEach((i, k) => { i.previousElementSibling.textContent = words[k]; i.setAttribute('aria-valuetext', words[k]); }); }; ins.forEach(i => i.addEventListener('input', run)); run(); };

export const figures = {
  screening(el) {
    el.innerHTML = `<svg viewBox="0 0 600 250" aria-hidden="true"></svg>${slider('prev', 'Babies with the condition', 1, 50, 1, 20)}<figcaption aria-live="polite"></figcaption>`;
    wire(el, n => {                     // 1,000 babies, one dot for every five
      const sick = n * 10, caught = Math.round(sick * .772), alarm = Math.round((1000 - sick) * .125), miss = sick - caught;
      const a = Math.round(caught / 5), b = Math.round(sick / 5), c = b + Math.round(alarm / 5); let s = '';
      for (let i = 0; i < 200; i++) { const x = 15 + (i % 25) * 23.7, y = 15 + (i / 25 | 0) * 27, k = i < a ? 0 : i < b ? 1 : i < c ? 2 : 3; s += k === 1 ? `<path d="M${x - 7} ${y - 7}l14 14m0-14l-14 14" stroke="var(--hot)" stroke-width="3.5"/>` : `<circle cx="${x}" cy="${y}" r="${k === 3 ? 3 : 8}" fill="${k === 0 ? 'var(--hot)' : k === 2 ? 'none' : 'var(--ln)'}" stroke="var(--tx)" stroke-width="${k === 2 ? 2 : 0}"/>`; }
      s += '<circle cx="15" cy="238" r="8" fill="var(--hot)"/><text x="30" y="243">caught</text><path d="M118 231l14 14m0-14l-14 14" stroke="var(--hot)" stroke-width="3.5"/><text x="142" y="243">missed</text><circle cx="240" cy="238" r="8" fill="none" stroke="var(--tx)" stroke-width="2"/><text x="256" y="243">false alarm</text><circle cx="400" cy="238" r="3" fill="var(--ln)"/><text x="412" y="243">healthy, left alone</text>';
      el.querySelector('svg').innerHTML = s;
      el.querySelector('figcaption').textContent = `Out of 1,000 babies, ${sick} have it: ${caught} caught, ${miss} missed. Another ${alarm} healthy babies are flagged. Accuracy is ${((caught + 1000 - sick - alarm) / 10).toFixed(1)}%, while always answering “healthy” would score ${100 - n}%.`;
      return [`${n} in 100`];
    });
  },
  states(el) {
    el.innerHTML = `<svg viewBox="0 0 600 190" aria-hidden="true"></svg>${slider('sec', 'Track sections', 2, 30, 1, 8)}<figcaption aria-live="polite"></figcaption>`;
    wire(el, n => {
      const w = 560 / n; let s = ''; for (let i = 0; i < n; i++) s += `<path d="M${20 + i * w + 2} 34h${w - 4}" stroke="${(i * 7) % 5 < 2 ? 'var(--hot)' : 'var(--tx)'}" stroke-width="9"/>`;
      const b = v => Math.max(4, Math.log2(v) / 30 * 560);
      s += `<text x="20" y="84">rows, whole network</text><rect x="20" y="92" width="${b(2 ** n)}" height="22" fill="var(--hot)"/><text x="20" y="142">rows, local view</text><rect x="20" y="150" width="${b(12)}" height="22" fill="var(--tx)"/>`;
      el.querySelector('svg').innerHTML = s;
      el.querySelector('figcaption').textContent = `Seeing the whole network takes ${(2 ** n).toLocaleString('en-GB')} rows. A local view with, say, 4 congestion levels and 3 priorities always takes 12. Each step along the bars is a doubling.`;
      return [String(n)];
    });
  },
  apogee(el) {
    el.innerHTML = `<svg viewBox="0 0 600 280" aria-hidden="true"></svg>${slider('noise', 'Sensor noise', 0, 12, 1, 5)}${slider('win', 'Window', 1, 20, 1, 1)}<figcaption aria-live="polite"></figcaption>`;
    let seed = 11; const r = () => (seed = seed * 16807 % 2147483647) / 2147483647, N = 141, jit = Array.from({ length: N }, () => (r() + r() + r() - 1.5) / .5);
    wire(el, (noise, w) => {            // ten samples a second, peak at t = 0
      const t = i => (i - 70) / 10, h = i => 1000 - 4.9 * t(i) ** 2, z = i => h(i) + jit[i] * noise, X = i => 20 + i * 4, Y = v => 30 + (1012 - v) * .82;
      const mean = (a, b) => { let s = 0; for (let i = a; i < b; i++) s += z(i); return s / (b - a); };
      let hit = -1; for (let i = 2 * w; i <= N; i++) if (mean(i - w, i) < mean(i - 2 * w, i - w)) { hit = i - 1; break; }
      let s = '', d = ''; for (let i = 0; i < N; i++) { s += `<circle cx="${X(i)}" cy="${Y(z(i)).toFixed(1)}" r="2.2" fill="var(--ln)"/>`; d += `${i ? 'L' : 'M'}${X(i)} ${Y(h(i)).toFixed(1)}`; }
      s += `<path d="${d}" fill="none" stroke="var(--tx)" stroke-width="1.6"/><path d="M${X(70)} 24V250" stroke="var(--tx)" stroke-dasharray="4 5"/><text x="${X(70)}" y="270" text-anchor="middle">true peak</text>`;
      if (hit >= 0) s += `<path d="M${X(hit)} 24V250" stroke="var(--hot)" stroke-width="3"/><text x="${Math.min(540, Math.max(60, X(hit)))}" y="14" text-anchor="middle">detected</text>`;
      el.querySelector('svg').innerHTML = s; const dt = hit < 0 ? 0 : t(hit);
      el.querySelector('figcaption').textContent = hit < 0 ? 'No peak detected in this flight.' : dt < -.05 ? `Fires ${(-dt).toFixed(1)} seconds early, still climbing. That’s a parachute at speed.` : `Fires ${dt.toFixed(1)} seconds after the peak, having dropped ${(4.9 * dt * dt).toFixed(1)} metres.`;
      return [`about ${noise} m`, w === 1 ? '1 sample' : `${w} samples`];
    });
  },
};
