// Järnnatt – start: titelskärm, kapitelval, fortsätt.
(function (JN) {
  const params = new URLSearchParams(location.search);
  const game = new JN.Game({canvas: document.getElementById('view'), fast: params.has('test')});
  window.jarnnatt = game; // för felsökning och automatiska tester
  if (params.has('hot')) game.debugHot = true;
  const $ = id => document.getElementById(id);
  const save = JN.Game.readSave();

  async function start(chId, saved = null) {
    const ch = JN.chapters[chId]; if (!ch) return;
    game.sound.init();
    $('title').hidden = true;
    await game.startChapter(ch, saved);
  }
  const btns = $('titleBtns');
  if (save && JN.chapters[save.chapterId]) {
    const b = document.createElement('button'); b.textContent = 'Fortsätt'; b.onclick = () => start(save.chapterId, save); btns.appendChild(b);
  }
  const n = document.createElement('button'); n.textContent = 'Nytt spel';
  n.onclick = () => { JN.Game.clearSave(); start(JN.CHAPTERS[0].id); }; btns.appendChild(n);
  $('chapters').innerHTML = JN.CHAPTERS.map(c => {
    const open = c.available && JN.chapters[c.id] && (!c.requires || game.gflag(c.requires) || params.has('alla'));
    const done = game.gflag(c.id + '.klar');
    return `<${open ? 'button' : 'div'} class="chap${open ? '' : ' locked'}" data-ch="${c.id}">
      <div class="nr">KAPITEL ${c.nr}</div>
      <div><b>${c.title}${done ? ' ✓' : ''}</b><span>${open ? `${c.city} · ${c.hero}` : c.teaser}</span></div></${open ? 'button' : 'div'}>`;
  }).join('');
  $('chapters').onclick = e => { const b = e.target.closest('button.chap'); if (b) { JN.Game.clearSave(); start(b.dataset.ch); } };
  $('fade').style.opacity = 0;
  if (params.has('kapitel')) start(params.get('kapitel'));
})(window.JN);
