// Järnnatt – kapitelregister.
// Varje kapitel är en egen modul med egen stad, egen huvudperson, egna scener och föremål.
// Storyn hålls ihop av globala flaggor (game.setGlobal / game.gflag) som överlever mellan kapitel.
//
// Lägg till ett nytt kapitel:
//   1. Kopiera mappen content/kapitel1 till content/kapitelN och byt innehåll.
//   2. Lägg till en rad här med load: () => import('./kapitelN/index.js').
//   3. Sätt requires: 'kap1.klar' om kapitlet ska låsas upp först när kapitel 1 är klart.

export const CHAPTERS = [
  {
    id: 'kap1', nr: 1, title: 'Malmbanan', city: 'Kiruna', hero: 'Elin Rautio',
    load: () => import('./kapitel1/index.js'),
  },
  {
    id: 'kap2', nr: 2, title: 'Okänt', city: 'En annan stad', hero: 'En annan röst',
    teaser: 'En annan stad. En annan röst. Samma natt.',
    requires: 'kap1.klar',
    load: null, // byggs i nästa steg
  },
  {
    id: 'kap3', nr: 3, title: 'Okänt', city: '?', hero: '?',
    teaser: 'Spåren möts.',
    requires: 'kap2.klar',
    load: null,
  },
];
