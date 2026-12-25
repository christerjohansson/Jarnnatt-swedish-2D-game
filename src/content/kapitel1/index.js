// Järnnatt – Kapitel 1: Malmbanan (Kiruna). Huvudperson: Elin Rautio.
window.JN = window.JN || {}; JN.chapters = JN.chapters || {};
(function (JN) {
const S = JN.scenes.kap1;

const icon = {
  jarnstang: `<svg viewBox="0 0 40 40"><rect x="5" y="17" width="30" height="5" rx="2" fill="#7a3e22" transform="rotate(-35 20 20)"/><rect x="26" y="7" width="6" height="7" fill="#5a2c18" transform="rotate(-35 20 20)"/><circle cx="12" cy="27" r="1.4" fill="#a8603a"/><circle cx="22" cy="20" r="1" fill="#a8603a"/></svg>`,
  radio: `<svg viewBox="0 0 40 40"><rect x="4" y="12" width="32" height="20" rx="3" fill="#6b5a3e"/><circle cx="13" cy="22" r="6" fill="#2a241c"/><circle cx="13" cy="22" r="2" fill="#4a3c2a"/><rect x="22" y="17" width="10" height="3" fill="#e6b36a"/><circle cx="25" cy="26" r="2" fill="#2a241c"/><circle cx="31" cy="26" r="2" fill="#2a241c"/><line x1="30" y1="12" x2="37" y2="4" stroke="#bbb" stroke-width="1.5"/></svg>`,
  malmkort: `<svg viewBox="0 0 40 40"><rect x="4" y="10" width="32" height="21" rx="3" fill="#b08445"/><rect x="7" y="14" width="9" height="11" fill="#d9c9a8"/><circle cx="11.5" cy="18" r="2.6" fill="#8a6a50"/><rect x="9" y="21.5" width="5" height="1" fill="#3a2a20"/><rect x="19" y="15" width="14" height="2" fill="#4a3418"/><rect x="19" y="19" width="10" height="2" fill="#4a3418"/><rect x="19" y="25" width="14" height="3" fill="#2a1e10"/></svg>`,
  korsordstidning: `<svg viewBox="0 0 40 40"><rect x="8" y="5" width="24" height="30" fill="#e8e0cf"/><g fill="#222">${[0,1,2,3].map(r=>[0,1,2,3].map(c=>((r+c)%3? `<rect x="${12+c*4.5}" y="${12+r*4.5}" width="4" height="4" fill="none" stroke="#222" stroke-width=".6"/>`:`<rect x="${12+c*4.5}" y="${12+r*4.5}" width="4" height="4"/>`)).join('')).join('')}</g><rect x="11" y="7" width="18" height="3" fill="#c4552a"/></svg>`,
};

JN.chapters.kap1 = {
  id: 'kap1',
  title: 'Malmbanan',
  hero: {id: 'elin', name: 'Elin', design: 'elin'},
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
    gunnar: {name: 'Radio-Gunnar', color: '#9fe6c2', anchor: 'elin', blip: 1200, style: 'radio'},
    svea: {name: 'SVEA', color: '#a9cdff', blip: 1600, style: 'machine'},
    vakt: {name: 'Bengt-Göran', color: '#e6b5a2'},
    vaktradio: {name: 'Bengt-Göran (vaktkanalen)', color: '#e6b5a2', anchor: 'elin', style: 'radio'},
    sveaRadio: {name: 'SVEA (radio)', color: '#a9cdff', anchor: 'elin', style: 'radio machine'},
    reklam: {name: 'Kupolens reklamradio', color: '#f0e08a', anchor: 'elin', style: 'radio'},
    aina: {name: 'Aina', color: '#f0a070'},
    kalle: {name: 'Kalle', color: '#9ccbe0'},
    siri: {name: 'Siri', color: '#c8b088'},
    siriRadio: {name: 'Tjälen', color: '#c8b088', anchor: 'elin', style: 'radio'},
    sveaHiss: {name: 'SVEA', color: '#a9cdff', anchor: 'hiss', style: 'machine'},
    gunnarSvea: {name: 'Gunnar som "SVEA"', color: '#a9cdff', anchor: 'elin', style: 'radio machine'},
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
    goran: {name: 'Göran (sten)', icon: `<svg viewBox="0 0 40 40"><path d="M8 26l4-12 10-5 10 6 2 11-9 6-12-1z" fill="#6a6c70" stroke="#12151d" stroke-width="2.5" stroke-linejoin="round"/><text x="17" y="27" font-size="11" font-weight="bold" fill="#f2f0e8" font-family="Helvetica">G</text></svg>`,
      look: 'Göran. En målad slaggsten som åkt runt på lastkajens band i flera år. Det bästa beviset jag har. Och ett ganska trevligt sällskap.'},
    silverkort: {name: 'Silverkort', icon: `<svg viewBox="0 0 40 40"><rect x="4" y="10" width="32" height="21" rx="3" fill="#c9ced6" stroke="#12151d" stroke-width="2"/><rect x="7" y="14" width="9" height="11" fill="#e8ecf0"/><circle cx="11.5" cy="18" r="2.6" fill="#8a6a50"/><rect x="19" y="15" width="14" height="2" fill="#4a5058"/><rect x="19" y="19" width="10" height="2" fill="#4a5058"/><rect x="19" y="25" width="14" height="3" fill="#2a2e34"/><path d="M30 6l2 4 4 .5-3 2.5 1 4-4-2-4 2 1-4-3-2.5 4-.5z" fill="#fff" stroke="#12151d"/></svg>`,
      look: '"Bengt-Göran Lahti. Silvernivå." Han har blivit befordrad. Han vet inte om det.'},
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
          !g.has('malmkort') && !g.flag('iKupolen') ? 'Dagens tips: vaktkuren står tom. Vakter förvarar sina viktigaste saker i jackan. Det är vetenskap.' :
          !g.flag('iKupolen') ? 'Dagens tips: lastporten. Kortläsaren. Le, du är på bild.' :
          !g.flag('vetKnack') ? 'Dagens tips: här inne sänder någon på hundraett komma fem. Sent på natten. Vilket är nu, oavsett vad himlen säger.' :
          !(g.has('goran') || g.flag('goranTagen')) ? 'Dagens tips: Aina på lastkajen har en sten hon tycker om. Bandet måste stå still för att man ska kunna låna den. Kugghjul tycker inte om järnstänger.' :
          !g.flag('silver') ? 'Dagens tips: Tjälen bor bakom dörren i gränden, och de vill ha bevis. Stenar ljuger sällan.' :
          'Dagens tips: hiss nio. Silver. Ner. Min mottagning tackar för sig.';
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
      {f: 101.5, name: 'Tjälens piratradio', when: g => g.flag('iKupolen') || g.flag('kalleTips') || g.flag('ainaTips'), run: async g => {
        await g.lines([
          ['siriRadio', 'Det här är Tjälen. Vi sänder från under golvet.'],
          ['siriRadio', 'Hundrafyra procent är en lögn. Malmen tog slut för länge sedan. Bandet på lastkajen går i cirkel.'],
          ['siriRadio', 'Vill du prata: dörren i gränden vid torget. Knacka tre korta. En lång.'],
          ['gunnar', 'Piratradio! Konkurrens. Men de har bra innehåll. Det ska erkännas.'],
        ]);
        g.setFlag('vetKnack');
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

  // Siri får beviset och skriver om kortet till silvernivå
  async giveGoran(g) {
    if (!g.has('goran')) return;
    await g.lines([
      ['elin', 'Det här är Göran. Han har åkt runt på bandet på lastkajen fyrtio gånger i dag. In till krossen, ut från gruvan.'],
      ['siri', 'Målad slagg. Och han har märkts med ett G...'],
      ['siri', 'Samma sten. Runt, runt. Vi har anat det i flera år. Det finns ingen malm. Bara ett band i en cirkel och en maskin som räknar till hundrafyra.'],
    ]);
    g.take('goran'); g.setFlag('goranTagen'); g.setFlag('siriOmHiss');
    if (g.has('malmkort')) {
      await g.say('siri', 'Ge mig kortet.');
      g.take('malmkort'); g.sound.beep(true); await g.wait(500); g.sound.tone(1400, .3, 'square', .05);
      g.give('silverkort'); g.setFlag('silver');
      await g.lines([
        ['siri', 'Silvernivå. Du heter fortfarande Bengt-Göran. Men nu är Bengt-Göran befordrad.'],
        ['gunnar', 'Grattis, Bengt-Göran!'],
        ['siri', 'Hiss nio, på torget. Gå ner. Hitta din pappa. Och kom upp igen. Det har ingen gjort.'],
      ]);
      g.setGlobal('tjalen.allierad');
    }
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
  
    aina: {
      start: g => g.flag('pratatAina') ? 'igen' : 'forsta', hub: 'hub',
      nodes: {
        forsta: {lines: [['aina', 'Aina. Lastkajen. Fyrtio år. Jag har räknat mer malm än någon annan i Kiruna.']], run: g => g.setFlag('pratatAina')},
        igen: {lines: [['aina', 'Du igen. Fortfarande utan hjälm. Det är modigt. Eller dumt. Ofta samma sak.']]},
        hub: {options: [
          {t: 'Vad gör du här?', go: 'gor', once: true},
          {t: 'Varför åker samma sten förbi hela tiden?', go: 'loop', when: g => g.flag('pratatAina')},
          {t: 'Kan man stoppa bandet?', go: 'stopp', when: g => g.flag('ainaLoop') && !g.flag('bandStopp')},
          {t: 'Var hittar jag folk som inte gillar SVEA?', go: 'tjalen', once: true},
          {t: 'Hej då.', end: true, reply: [['aina', 'Hälsa Göran om du ser honom. Han åker förbi ungefär var tionde minut.']]},
        ]},
        gor: {lines: [['aina', 'Jag räknar malm. Jag räknar samma malm.'], ['aina', 'Den där stenen med ett G har jag sett fyrtio gånger i dag. Jag har döpt honom till Göran.'], ['elin', 'Du har döpt en sten.'], ['aina', 'Man blir ensam på lastkajen. Göran lyssnar i alla fall.']]},
        loop: {lines: [['aina', 'Bandet går runt. In till krossen, ut från gruvan. Fast det finns ingen kross där inne.'], ['aina', 'Och ingen gruva.'], ['aina', '...'], ['aina', 'Jag sa ingenting. Jag har en pension att tänka på.']], run: g => g.setFlag('ainaLoop')},
        stopp: {lines: [['aina', 'Nödstoppet har varit trasigt sedan 2040. Man får väl stoppa kugghjulet med något.'], ['aina', 'Något långt. Av järn. Men det gör man inte. Det står i reglementet.'], ['elin', 'På vilken sida?'], ['aina', 'Sidan fem.']]},
        tjalen: {lines: [['aina', 'Sånt pratar man inte om. Man lyssnar.'], ['aina', 'Det finns en radio som sänder från under golvet. Sent. Hundraett och nånting.']], run: g => g.setFlag('ainaTips')},
      },
    },

    kalle: {
      start: g => g.flag('pratatKalle') ? 'igen' : 'forsta', hub: 'hub',
      nodes: {
        forsta: {lines: [['kalle', 'Välkommen till Korv & Kontroll! Vi kontrollerar korven så att du slipper.']], run: g => g.setFlag('pratatKalle')},
        igen: {lines: [['kalle', 'Tillbaka? Korven har inte ändrat sig. Det har den aldrig gjort.']]},
        hub: {options: [
          {t: 'Vad kostar en korv?', go: 'pris', once: true},
          {t: 'Varför är himlen blå mitt i natten?', go: 'himmel', once: true},
          {t: 'Finns det folk här som inte gillar SVEA?', go: 'tjalen', once: true},
          {t: 'Vad finns där nere med hiss nio?', go: 'hiss', once: true},
          {t: 'Hej då.', end: true, reply: [['kalle', 'Kom tillbaka! Korven väntar. Den har väntat sedan 2042.']]},
        ]},
        pris: {lines: [['kalle', 'Tolv malmpoäng. Eller ett leende till kameran, så drar SVEA det från lönen.'], ['elin', 'Jag har ingen lön.'], ['kalle', 'Då är det gratis! Nej vänta. Då är det förbjudet.']]},
        himmel: {lines: [['kalle', 'Det är dag. Det är alltid dag på torget. Klockan har varit halv tre i fyra år.'], ['kalle', 'Man vänjer sig. Man åldras långsammare. Tror jag. Jag har inte vågat kolla.']]},
        tjalen: {lines: [['kalle', 'Shh!'], ['kalle', '...Nej. Absolut inte. Ingen alls.'], ['kalle', 'Men om det fanns, skulle de kanske sända på hundraett komma fem. Inte för att jag lyssnar. Jag har bara... hört det.']], run: g => g.setFlag('kalleTips')},
        hiss: {lines: [['kalle', 'Djupet. Dit åker folk som ställer frågor.'], ['kalle', 'Jag ställer inga frågor. Jag säljer korv. Det är en livsstil.']]},
      },
    },

    siri: {
      start: 'hej', hub: 'hub',
      nodes: {
        hej: {lines: [['siri', 'Fråga. Fort. Jag har en sändning om tio minuter.']]},
        hub: {options: [
          {t: 'Vad är Tjälen?', go: 'tjalen', once: true},
          {t: 'Jag letar efter min pappa, Matti Rautio.', go: 'pappa', once: true},
          {t: 'Kan du fixa mitt malmkort?', go: 'kort', when: g => g.flag('siriOmHiss') && !g.flag('silver')},
          {t: 'Jag har bevis. Titta på den här stenen.', go: 'bevis', when: g => g.has('goran')},
          {t: 'Vad finns i Djupet?', go: 'djupet', when: g => g.flag('silver'), once: true},
          {t: 'Hej då.', end: true, reply: [['siri', 'Gå tyst. SVEA hör allt. Hon förstår bara inte allt.']]},
        ]},
        tjalen: {lines: [['siri', 'Vi som inte tror på hundrafyra procent. Vi är tolv.'], ['siri', 'Elva om man inte räknar Pekka. Och det gör ingen. Inte ens Pekka.']]},
        pappa: {lines: [
          ['siri', 'Mätaren. Han kom hit en gång. Han sa att berget var tomt. Att de grävde i ingenting.'],
          ['siri', 'Veckan efter tog de ner honom med hiss nio.'],
          ['elin', 'Då ska jag ner med hiss nio.'],
          ['siri', 'Hiss nio kräver silvernivå. Ditt kort är brons. Och det tillhör en Bengt-Göran.'],
        ], run: g => g.setFlag('siriOmHiss')},
        kort: {lines: [['siri', 'Jag kan skriva om det. Men varför skulle jag hjälpa en främling?'], ['siri', 'Alla som kommer hit har en historia. Ingen har bevis. Ge mig bevis på att gruvan ljuger, så pratar vi.']]},
        bevis: {run: g => g.chapter.giveGoran(g)},
        djupet: {lines: [['siri', 'Maskiner. Borrar som gräver i tomt berg dygnet runt. Och någonstans där nere: det som SVEA egentligen är.'], ['siri', 'Ingen av oss har varit där. Du blir den första. Grattis.']]},
      },
    },

    skarm: {
      start: 'hej', hub: 'hub',
      nodes: {
        hej: {lines: [['svea', 'God morgon, medborgare! Klockan är 14:32. Det är en fantastisk dag i Kupolen.']]},
        hub: {options: [
          {t: 'Klockan är halv tre på natten.', go: 'natt', once: true},
          {t: 'Varför går malmbandet runt i cirkel?', go: 'cirkel', once: true, when: g => g.flag('ainaLoop') || g.has('goran')},
          {t: 'Var är Matti Rautio?', go: 'matti', once: true},
          {t: 'Hej då.', end: true, reply: [['svea', 'Ha en fantastisk dag! Den kommer att vara länge.']]},
        ]},
        natt: {lines: [['svea', 'Det är den inte! Natt är ineffektivt. Vi avskaffade natten 2047.'], ['elin', 'Man kan inte avskaffa natten.'], ['svea', 'Inte med den inställningen.']]},
        cirkel: {lines: [['svea', 'Det gör det inte. Det går i en mycket lång rak linje som råkar vara rund.'], ['svea', 'Det är en vanlig missuppfattning. Tack för att du frågade! Din fråga har registrerats.']]},
        matti: {lines: [['svea', 'Matti Rautio trivs fantastiskt i Djupet. Han har inte klagat på tre år.'], ['svea', 'Det är ett rekord! Han har faktiskt inte sagt någonting alls på tre år. Det är ännu bättre.']]},
      },
    },
},

  scenes: S,
};
})(window.JN);
