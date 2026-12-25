# Utveckling

Den här grenen innehåller allt som behövs för att utveckla Järnnatt. `main` innehåller bara den spelbara versionen.

| Mapp | Innehåll |
| --- | --- |
| `tests/genomspelning.py` | Automatisk genomspelning av kapitel 1 i headless Chrome |
| `_gammal_3d_version/` | Den tidiga 3D-prototypen (Three.js), sparad som referens |
| `docs/prototyp/` | Första exempelbilden och 3D-miljön av bangården |

## Kör genomspelningen

```
pip install playwright
playwright install chromium
python tests/genomspelning.py
```

## Felsökning i spelet

- `index.html?test` snabbar upp repliker och gång
- `index.html?alla` låser upp alla kapitel på titelskärmen
- `index.html?hot` eller F2 visar klickytor och gångyta

## Arbetsflöde

1. Utveckla och testa på `development`.
2. Slå ihop till `main` när en version är spelbar: `git checkout main && git merge development -- index.html src img docs/skarmdumpar README.md`, eller med en vanlig merge följd av att utvecklingsmapparna tas bort.
