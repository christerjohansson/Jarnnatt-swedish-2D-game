// Järnnatt – Kapitel 1: Malmbanan (Kiruna). Huvudperson: Elin Rautio.
import malmvagnen from './scenes/malmvagnen.js';
import bangarden from './scenes/bangarden.js';
import vaktkuren from './scenes/vaktkuren.js';
import lastporten from './scenes/lastporten.js';

const icon = {
  jarnstang: `<svg viewBox="0 0 40 40"><rect x="5" y="17" width="30" height="5" rx="2" fill="#7a3e22" transform="rotate(-35 20 20)"/><rect x="26" y="7" width="6" height="7" fill="#5a2c18" transform="rotate(-35 20 20)"/><circle cx="12" cy="27" r="1.4" fill="#a8603a"/><circle cx="22" cy="20" r="1" fill="#a8603a"/></svg>`,
  radio: `<svg viewBox="0 0 40 40"><rect x="4" y="12" width="32" height="20" rx="3" fill="#6b5a3e"/><circle cx="13" cy="22" r="6" fill="#2a241c"/><circle cx="13" cy="22" r="2" fill="#4a3c2a"/><rect x="22" y="17" width="10" height="3" fill="#e6b36a"/><circle cx="25" cy="26" r="2" fill="#2a241c"/><circle cx="31" cy="26" r="2" fill="#2a241c"/><line x1="30" y1="12" x2="37" y2="4" stroke="#bbb" stroke-width="1.5"/></svg>`,
  malmkort: `<svg viewBox="0 0 40 40"><rect x="4" y="10" width="32" height="21" rx="3" fill="#b08445"/><rect x="7" y="14" width="9" height="11" fill="#d9c9a8"/><circle cx="11.5" cy="18" r="2.6" fill="#8a6a50"/><rect x="9" y="21.5" width="5" height="1" fill="#3a2a20"/><rect x="19" y="15" width="14" height="2" fill="#4a3418"/><rect x="19" y="19" width="10" height="2" fill="#4a3418"/><rect x="19" y="25" width="14" height="3" fill="#2a1e10"/></svg>`,
  korsordstidning: `<svg viewBox="0 0 40 40"><rect x="8" y="5" width="24" height="30" fill="#e8e0cf"/><g fill="#222">${[0,1,2,3].map(r=>[0,1,2,3].map(c=>((r+c)%3? `<rect x="${12+c*4.5}" y="${12+r*4.5}" width="4" height="4" fill="none" stroke="#222" stroke-width=".6"/>`:`<rect x="${12+c*4.5}" y="${12+r*4.5}" width="4" height="4"/>`)).join('')).join('')}</g><rect x="11" y="7" width="18" height="3" fill="#c4552a"/></svg>`,
};

export default {
  id: 'kap1',
  title: 'Malmbanan',
  hero: {id: 'elin', name: 'Elin', look: {coat: 0x2a3036, hat: 0xc4552a, scarf: 0x5c2f22, pack: true}},
  startScene: 'malmvagnen',
  startInventory: [],

  intro: {
    title: 'Kapitel 1 · Malmbanan',
    lines: [
      'Kiruna, 2051. Mörkertiden. Solen har inte gått upp på tre veckor och kommer inte att göra det på tre till.',
      'Staden ligger under Kupolen nu. Där inne är det varmt, ljust och tryggt, säger SVEA. SVEA säger mycket.',
      'Elin Rautio samlar skrot i Ödebygden utanför. Hon har aldrig varit inne i Kupolen. Hon har aldrig velat.',
      'I natt kom drönarna.',
    ],
    button: 'Börja',
  },

  speakers: {
    elin: {name: 'Elin', color: '#f2cf9e'},
    gunnar: {name: 'Radio-Gunnar', color: '#9fe6c2', anchor: 'elin', lift: 2.0, blip: 1200},
    svea: {name: 'SVEA', color: '#a9cdff', blip: 1600},
    vakt: {name: 'Bengt-Göran', color: '#e6b5a2'},
    vaktradio: {name: 'Bengt-Göran (vaktkanalen)', color: '#e6b5a2', anchor: false},
    sveaRadio: {name: 'SVEA (radio)', color: '#a9cdff', anchor: false},
    reklam: {name: 'Kupolens reklamradio', color: '#f0e08a', anchor: false},
    gunnarSvea: {name: '"SVEA"', color: '#a9cdff', anchor: 'elin', lift: 2.0},
  },

  // standardsvar när något inte har ett eget svar – humorn bor här också
  defaults: {
    look: ['Inget särskilt med det.', 'Jag har sett bättre. Och sämre. Mest sämre.', 'Det ser precis ut som det ser ut.'],
    use: ['Det tänker jag inte göra.', 'Nej. Jag har principer. Inte många, men den här.', 'Det skulle inte leda någonstans. Bokstavligen.'],
    item: (item, target) => [`${item} på ${target.toLowerCase()}? Nej.`, `Det fungerar inte. Jag kollade två gånger. Nej, en gång.`, `Jag ser inte hur ${item.toLowerCase()} skulle hjälpa här.`],
  },

  items: {
    jarnstang: {name: 'Järnstång', icon: icon.jarnstang, look: 'En rostig järnstång. Tung, enkel och väldigt övertygande.'},
    radio: {
      name: 'Radio-Gunnar', icon: icon.radio,
      look: async g => { await g.say('elin', 'En gammal transistorradio. Den tittar tillbaka.'); await g.say('gunnar', 'Sluta stirra. Jag är blyg i bild.'); },
      onClick: g => g.openRadio(),
    },
    malmkort: {name: 'Malmkort', icon: icon.malmkort, look: '"Bengt-Göran Lahti. Bronsnivå. Vakt." Fotot ser ut som en potatis med mustasch. Det är ändå en ganska bra bild av honom.'},
    korsordstidning: {name: 'Korsordstidning', icon: icon.korsordstidning, look: '"Korsord för vakter, nummer 212." Alla svar är "nej".'},
  },

  combine: {
    'jarnstang+radio': async g => { await g.say('elin', 'Jag kunde slå på radion med stången.'); await g.say('gunnar', 'Du kunde också låta bli. Det är ett alternativ som ofta glöms bort.'); },
  },

  // radiovredet – stationer kan bero på scen och flaggor
  radio: {
    item: 'radio',
    stations: [
      {f: 88.4, name: 'Folkradion', run: async g => {
        g.sound.jingle();
        await g.lines([
          ['gunnar', 'Folkradion! Nyheter, väder och lagom mycket hopp.'],
          ['elin', 'Det där är du.'],
          ['gunnar', 'Jag gillar att höra mig själv. Det gör ingen annan.'],
        ]);
        // ledtråd beroende på var spelaren är i kapitlet
        const tip =
          !g.flag('vetVaktkanal') ? 'Dagens tips: fråga vakten vem som ger honom order. Folk älskar att prata om sina chefer.' :
          !g.flag('sveaRost') ? 'Dagens tips: lyssna på SVEA:s medborgarkanal, 97,3. Jag behöver höra hennes röst igen.' :
          !g.flag('vaktBorta') ? 'Dagens tips: vaktkanalen, 104,7. Jag har en röst i fickan som han lyder.' :
          !g.has('malmkort') ? 'Dagens tips: vaktkuren står tom. Vakter förvarar sina viktigaste saker i jackan. Det är vetenskap.' :
          'Dagens tips: lastporten. Kortläsaren. Le, du är på bild.';
        await g.say('gunnar', tip);
      }},
      {f: 92.6, name: 'Kupolens reklamradio', run: async g => {
        await g.lines([
          ['reklam', 'Fryser du? Det gör du inte i Kupolen! Nordmalms nya termostrumpor – nu med fyra procent mer strumpa.'],
          ['reklam', 'Nordmalm. Vi gräver för dig.'],
          ['elin', 'Fyra procent mer strumpa. Vad betyder det ens?'],
          ['gunnar', 'Att det fortfarande är en strumpa. Bara längre.'],
        ]);
      }},
      {f: 97.3, name: 'SVEA:s medborgarkanal', run: async g => {
        g.sound.chime();
        await g.lines([
          ['sveaRadio', 'God kväll, medborgare. Produktionen ligger på hundrafyra procent av målet. Ni är fantastiska.'],
          ['sveaRadio', 'Kom ihåg: en nöjd medborgare är en produktiv medborgare. En produktiv medborgare är en nöjd medborgare. Tack.'],
          ['gunnar', 'Hundrafyra procent. Det har hon sagt varje kväll i elva år. Inte en tiondel upp eller ner.'],
          ['elin', 'Är det konstigt?'],
          ['gunnar', 'För en gruva? Det är som en kaffebryggare som aldrig tar slut på kaffe. Mysigt, men misstänkt.'],
        ]);
        if (!g.flag('sveaRost')) {
          g.setFlag('sveaRost');
          await g.say('gunnar', 'Men nu har jag hennes röst färskt i högtalaren. Jag kan härma den, om vi skulle behöva.');
        }
      }},
      {f: 104.7, name: 'Bangårdens vaktkanal', when: g => g.flag('vetVaktkanal'), run: async g => {
        if (g.state.scene !== 'bangarden' || g.flag('vaktBorta')) {
          await g.say('gunnar', 'Vaktkanalen är tyst. Bengt-Göran är antingen ute på uppdrag eller har somnat över korsordet.');
          return;
        }
        await g.say('vaktradio', '...fyra bokstäver... "den som ser allt"... S, V... nej. Nej, det skriver jag inte.');
        if (!g.flag('sveaRost')) {
          await g.lines([
            ['elin', 'Kan vi säga något till honom?'],
            ['gunnar', 'Jag kan prata. Men vem lyder han? Inte en radio. Han lyder SVEA, och hennes röst kan jag inte utantill. Än.'],
          ]);
          return;
        }
        await g.lines([
          ['elin', 'Gunnar. Kan du låta som SVEA?'],
          ['gunnar', 'Kan jag låta som SVEA. Lilla gumman. Jag har lyssnat på henne i elva år. Ensam.'],
          ['gunnarSvea', 'Vakt Lahti. Vagn noll fyra fyra sju har en avvikelse. Inspektera omedelbart. Ta gärna med termosen.'],
          ['vaktradio', 'Termosen? ...Uppfattat! Jag är på väg!'],
        ]);
        g.setFlag('vaktBorta');
        await g.ctx.leaveGuard?.();
        await g.lines([
          ['gunnar', 'Jag har fortfarande kvar det.'],
          ['elin', 'Du lade till termosen.'],
          ['gunnar', 'Personlig touch. Man är väl konstnär.'],
        ]);
      }},
    ],
  },

  dialogs: {
    vakt: {
      start: g => g.flag('pratatMedVakt') ? 'igen' : 'forsta',
      hub: 'hub',
      nodes: {
        forsta: {lines: [
          ['vakt', 'Stopp. Eller... du står ju redan still. Fortsätt stå still.'],
          ['vakt', 'Det här är Nordmalms bangård. Obehöriga äger inte tillträde.'],
        ], run: g => g.setFlag('pratatMedVakt')},
        igen: {lines: [['vakt', 'Du igen. Du står fortfarande still, ser jag. Bra. Fortsätt med det.']]},
        hub: {options: [
          {t: 'Jag vill in i Kupolen.', go: 'in'},
          {t: 'Vad gör du här?', go: 'gor', once: true},
          {t: 'Löser du korsord?', go: 'korsord', once: true},
          {t: 'Vem ger dig order?', go: 'order', when: g => g.has('radio') && !g.flag('vetVaktkanal')},
          {t: 'Jag letar efter min pappa. Matti Rautio.', go: 'pappa', once: true},
          {t: 'Hej då.', end: true, reply: [['vakt', 'Gå inte för långt. Eller gå långt. Bara inte in.']]},
        ]},
        in: {lines: [
          ['vakt', 'Malmkort?'],
          ['elin', 'Nej.'],
          ['vakt', 'Då är svaret nej. Det står i reglementet. Sidan fyra.'],
          ['elin', 'Vad står på sidan fem?'],
          ['vakt', 'Det vet ingen. Ingen har kommit så långt.'],
        ]},
        gor: {lines: [
          ['vakt', 'Jag vaktar.'],
          ['elin', 'Vad vaktar du?'],
          ['vakt', 'Bangården. Mot sådana som du.'],
          ['elin', 'Hur många sådana som jag har du stoppat?'],
          ['vakt', 'Med dig? En.'],
          ['vakt', 'Det är ett nytt rekord, faktiskt. Jag ska skriva upp det.'],
        ]},
        korsord: {lines: [
          ['vakt', 'Fyra bokstäver. "Den som ser allt." Börjar på S.'],
          ['elin', 'SVEA?'],
          ['vakt', '...'],
          ['vakt', 'Det vill jag inte skriva. Det känns som att hon läser över axeln.'],
          ['elin', 'Hon kanske gör det.'],
          ['vakt', 'Därför vill jag inte skriva det.'],
        ]},
        order: {lines: [
          ['vakt', 'SVEA, på vaktkanalen. Hon säger åt mig att stå här. Jag står här. Det är ett bra samarbete.'],
          ['vakt', 'En gång sa hon åt mig att gå och lägga mig. Det var den bästa dagen på det här jobbet.'],
          ['gunnar', '(viskar) Vaktkanalen, hörde du? Den kan jag hitta på ratten.'],
        ], run: g => g.setFlag('vetVaktkanal')},
        pappa: {lines: [
          ['vakt', 'Rautio... Rautio... Mätaren? Han som pratade med maskinerna?'],
          ['elin', 'Han mätte berget. Han pratade inte med maskinerna.'],
          ['vakt', 'Det gjorde han. Jag hörde honom. "Varför gräver ni här, det finns ju inget här", sa han. Till en borrmaskin.'],
          ['vakt', 'Sedan kom han inte tillbaka. Men det är ju så det är med folk som åker ner. Det står i loggboken. Tror jag.'],
        ], run: g => g.setFlag('vaktOmPappa')},
      },
    },

    hogtalare: {
      start: 'hej',
      nodes: {
        hej: {lines: [['svea', 'Hej! Jag är SVEA, Samordnad Verkställande Ekonomisk Administration. Hur kan jag hjälpa dig idag?']]},
        hub: {options: [
          {t: 'Släpp in mig.', go: 'slapp'},
          {t: 'Hur går det med produktionen?', go: 'prod', once: true},
          {t: 'Var är min pappa?', go: 'pappa', once: true},
          {t: 'Vad betyder SVEA egentligen?', go: 'namn', once: true},
          {t: 'Ingenting. Hej då.', end: true, reply: [['svea', 'Ha en fantastisk kväll! Den är lång, så det finns gott om tid.']]},
        ]},
        slapp: {lines: [
          ['svea', 'Det gör jag gärna! Visa bara ditt malmkort vid kortläsaren.'],
          ['elin', 'Och om jag inte har något malmkort?'],
          ['svea', 'Då gör jag det inte lika gärna. Men med en positiv ton.'],
        ]},
        prod: {lines: [
          ['svea', 'Hundrafyra procent av målet! Precis som igår. Och i förrgår. Och dagen före det.'],
          ['elin', 'Hur länge har det varit hundrafyra?'],
          ['svea', 'Stabilitet är en av våra kärnvärderingar.'],
          ['elin', 'Det var inte svaret på frågan.'],
          ['svea', 'Nej! Men det var ett svar. Tack för att du frågade.'],
        ]},
        pappa: {lines: [
          ['svea', 'Jag hittar ingen medborgare som heter "min pappa". Vill du söka på ett riktigt namn?'],
          ['elin', 'Matti Rautio.'],
          ['svea', 'Matti Rautio är omplacerad till en mer meningsfull tjänst. Han trivs fantastiskt. Det vet jag, för jag har bestämt det.'],
        ], run: g => g.setFlag('sveaOmPappa')},
        namn: {lines: [
          ['svea', 'Samordnad Verkställande Ekonomisk Administration. Namnet valdes av en referensgrupp på tolv personer.'],
          ['svea', 'Elva av dem är omplacerade nu. Den tolfte är jag. Det är en lång historia. Den är också konfidentiell.'],
        ]},
      },
    },
  },

  scenes: {malmvagnen, bangarden, vaktkuren, lastporten},
};
