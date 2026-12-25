// Järnnatt – start: titelskärm, kapitelval, fortsätt.
import {Game} from './engine/game.js';
import {CHAPTERS} from './content/chapters.js';

const params = new URLSearchParams(location.search);
const game = new Game({canvas: document.getElementById('view'), fast: params.has('test')});
window.jarnnatt = game; // för felsökning och automatiska tester

const $ = id => document.getElementById(id);
const save = Game.readSave();

async function start(chId, saved = null) {
  const meta = CHAPTERS.find(c => c.id === chId);
  game.sound.init();
  const mod = await meta.load();
  $('title').hidden = true;
  await game.startChapter(mod.default, saved);
}

function renderTitle() {
  const btns = $('titleBtns');
  btns.innerHTML = '';
  if (save && CHAPTERS.find(c => c.id === save.chapterId)?.load) {
    const b = document.createElement('button'); b.textContent = 'Fortsätt';
    b.onclick = () => start(save.chapterId, save); btns.appendChild(b);
  }
  const n = document.createElement('button'); n.textContent = 'Nytt spel';
  n.onclick = () => { Game.clearSave(); start(CHAPTERS[0].id); }; btns.appendChild(n);

  $('chapters').innerHTML = CHAPTERS.map(c => {
    const open = !!c.load && (!c.requires || game.gflag(c.requires) || params.has('alla'));
    const done = game.gflag(c.id + '.klar');
    return `<${open ? 'button' : 'div'} class="chap${open ? '' : ' locked'}" data-ch="${c.id}">
      <div class="nr">KAPITEL ${c.nr}</div>
      <div><b>${c.title}${done ? ' ✓' : ''}</b><span>${open ? `${c.city} · ${c.hero}` : c.teaser}</span></div>
    </${open ? 'button' : 'div'}>`;
  }).join('');
  $('chapters').onclick = e => { const b = e.target.closest('button.chap'); if (b) { Game.clearSave(); start(b.dataset.ch); } };
}
renderTitle();
document.getElementById('fade').style.opacity = 0;

if (params.has('kapitel')) start(params.get('kapitel'));
