// Järnnatt – kapitelregister.
// Varje kapitel är en egen fil med egen stad, egen huvudperson, egna scener och föremål.
// Storyn hålls ihop av globala flaggor (game.setGlobal / game.gflag) som överlever mellan kapitel.
//
// Lägg till ett nytt kapitel:
//   1. Kopiera mappen content/kapitel1 till content/kapitel2 och byt innehåll (JN.chapters.kap2, JN.scenes.kap2).
//   2. Lägg till kapitlets script-taggar i index.html.
//   3. Sätt available: true här. requires: 'kap1.klar' låser kapitlet tills kapitel 1 är klart.
window.JN = window.JN || {};
JN.CHAPTERS = [
  {id: 'kap1', nr: 1, title: 'Malmbanan', city: 'Kiruna', hero: 'Elin Rautio', available: true},
  {id: 'kap2', nr: 2, title: 'Okänt', city: 'En annan stad', hero: 'En annan röst', teaser: 'En annan stad. En annan röst. Samma natt.', requires: 'kap1.klar', available: false},
  {id: 'kap3', nr: 3, title: 'Okänt', city: '?', hero: '?', teaser: 'Spåren möts.', requires: 'kap2.klar', available: false},
];
