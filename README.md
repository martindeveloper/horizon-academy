# Horizon Academy

Česká studijní aplikace pro přípravu na zkoušku z astronomického kurzu AK1. Pokrok zůstává v prohlížeči a lze jej přenést pomocí exportu a importu JSON.

- [web](web/README.md) obsahuje samostatnou aplikaci Next.js, otázky, lekce, hvězdný katalog a testy.
- [tooling](tooling/README.md) obsahuje volitelné nástroje pro přípravu materiálů na Apple Silicon.

## Lokální spuštění

```sh
cd web
npm ci
npm run dev
```

Příkaz `npm run verify` zkontroluje formátování, lint a typy, spustí testy a sestaví produkční verzi.

## Nasazení z GitHubu

Při importu repozitáře do Vercelu nastavte **Root Directory** na `web` a zvolte **Next.js**. Pro instalaci použijte `npm ci` a pro sestavení `npm run build`. Všechna data potřebná pro sestavení jsou ve webu. Python, synchronizace ani přístup ke kurzu nejsou potřeba.

## Soukromá data

Git ignoruje složky `planetum/` (zdroje, model a prostředí Pythonu), `plaud/` (osobní přepisy) a `resources/` (spárované materiály a index). Zálohujte je samostatně.
