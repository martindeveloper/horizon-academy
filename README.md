<div align="center">

<img src="docs/images/academy.png" alt="Horizon Academy — astronomický kurz AK1" width="720" />

# Horizon Academy

**Příprava na zkoušku z astronomie v češtině.**
Od prvního odhadu přes práci s hvězdnou mapou až ke zkoušce nanečisto.

[![Kurz AK1](https://img.shields.io/badge/kurz-AK1-e2c07a?style=flat-square)](web/content/courses/ak1/lessons.json)
[![Node.js 24+](https://img.shields.io/badge/node-24%2B-e2c07a?style=flat-square)](web/README.md)
[![Next.js 16](https://img.shields.io/badge/Next.js-16-111?style=flat-square)](https://nextjs.org)
[![React 19](https://img.shields.io/badge/React-19-111?style=flat-square)](https://react.dev)

</div>

## Kurzy

Na úvodní stránce vyberte **Astro kurz 1**. Astro kurz 2 je v přípravě. Kurzy mají vlastní adresy a obsah. V části Pokrok najdete jeden místní profil s grafy pro jednotlivé kurzy a možností přenosu dat. [Návod pro přidání kurzu](web/content/courses/README.md) obsahuje i ukázkovou lekci.

[Co podle přednášek umět a kde to procvičit](docs/ak1-pozadavky.md)

## Jak se učit

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/images/moon.jpg" alt="Model první čtvrti Měsíce při pohledu od severu" />
      <h3>Učení</h3>
      <p>Kolik z měsíčního disku vidíš osvětleno v první čtvrti? Zkus odpověď odhadnout, posuň Měsíc po dráze a pak si řešení vybav zpaměti.</p>
      <p>104 témat · interaktivní modely · otázky zpaměti</p>
      <p><a href="web/content/courses/ak1/learn.json">Přehled témat →</a></p>
    </td>
    <td width="50%" valign="top">
      <img src="docs/images/sky.jpg" alt="Orion se zvýrazněnými spojnicemi na zimní obloze" />
      <h3>Poznávání oblohy</h3>
      <p>Najdi Orionův pás a vydej se od něj k Siriu. Až obrazec poznáš se spojnicemi, zkus to znovu na slepé mapě.</p>
      <p>20 souhvězdí · 5 dovedností · 116 mapových úloh</p>
      <p><a href="web/README.md#hvězdné-mapy-a-dovednosti">Mapy a jejich ověření →</a></p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/images/math.jpg" alt="Výpočet vzdálenosti hvězdy z roční paralaxy" />
      <h3>Trénink</h3>
      <p>Vypočítej vzdálenost hvězdy z paralaxy. Když se zasekneš, projdi si vzorový výpočet s jinými čísly a vrať se k původní úloze.</p>
      <p>Smíšený trénink · nové hodnoty · plánované opakování</p>
      <p><a href="web/README.md#výběr-otázek">Jak se vybírají otázky →</a></p>
    </td>
    <td width="50%" valign="top">
      <img src="docs/images/exam.jpg" alt="Zkouška nanečisto se třemi oddíly po čtyřech úlohách" />
      <h3>Zkouška nanečisto</h3>
      <p>Vyřeš čtyři úlohy z každého okruhu bez nápovědy. Po odevzdání si projdi chyby a otevři si k nim výklad nebo další příklad.</p>
      <p>Poznávání oblohy · výpočty · obecné znalosti</p>
      <p><a href="web/README.md#cesta-od-výkladu-ke-zkoušce">Průběh zkoušky →</a></p>
    </td>
  </tr>
</table>

## Co aplikace umí

- **Opakování podle výsledků.** Chybná odpověď se vrátí za deset minut, úloha s nápovědou za hodinu. Po samostatném úspěchu se interval postupně prodlužuje až na 30 dní.
- **Orientace na obloze.** Polohy hvězd vycházejí z katalogu. U otázek na souhvězdí mezi dvěma hvězdami kontroluje [ověřovací skript](tooling/check_sky.py) průběh nejkratšího oblouku přes hranice souhvězdí.
- **Studium bez účtu.** Pokrok zůstává v profilu prohlížeče. Na jiné zařízení nebo jinou doménu ho přeneseš pomocí [zálohy ve formátu JSON](web/README.md#místní-ukládání-a-přenos).
- **Na počítači i telefonu.** Mapu lze zvětšit přes celou obrazovku. Světlý a tmavý režim se řídí nastavením zařízení nebo vlastní volbou.

## Rychlý start

Potřebuješ Node.js 24 nebo novější a npm.

```bash
cd web
npm ci
npm run dev
```

Otevři <http://localhost:3000>. Všechny následující příkazy spouštěj z adresáře `web/`.

| Příkaz | Co provede |
| --- | --- |
| `npm run dev` | Spustí vývojový server |
| `npm run build` | Sestaví produkční verzi |
| `npm start` | Spustí sestavenou aplikaci |
| `npm test` | Ověří otázky, mapy, hodnocení a ukládání výsledků |
| `npm run check` | Vygeneruje typy Next.js a zkontroluje TypeScript |
| `npm run lint` / `npm run format` | Zkontroluje kód pomocí Oxlint nebo ho naformátuje pomocí Oxfmt |
| `npm run verify` | Zkontroluje formátování, kód a typy, spustí testy a sestaví aplikaci |

## Struktura projektu

```text
web/
  app/          Rozhraní, mapy, hodnocení a plánování opakování
  content/      Katalog kurzů a společné datové typy
    courses/    Vlastní lekce, témata, otázky, mapy a zkouška každého kurzu
  i18n/         České texty rozhraní
  public/       Hvězdný katalog a spojnice souhvězdí
  tests/        Automatické testy
tooling/        Příprava materiálů, přepisy a kontrola map
docs/images/    Náhledy pro README
```

## Technologie

[Next.js](https://nextjs.org) App Router · [React 19](https://react.dev) ·
[TypeScript 7](https://www.typescriptlang.org) · [Tailwind CSS 4](https://tailwindcss.com) ·
[Motion](https://motion.dev) · [Oxlint a Oxfmt](https://oxc.rs)

## Nasazení

Ve [Vercelu](https://vercel.com) importuj repozitář z GitHubu, nastav **Root Directory** na `web`
a vyber **Next.js**. Pro instalaci použij `npm ci`, pro sestavení `npm run build`.
Aplikace funguje bez databáze, klíčů API i přístupu k soukromým materiálům kurzu.

## Přidání lekce

1. Podle [návodu k přípravě materiálů](tooling/README.md) doplň katalog a synchronizuj seznam lekcí.
2. Přidej [výklad a otázky](web/README.md#přidání-lekce). Při úpravě existující otázky zachovej její ID, aby se studentům dál započítávaly dřívější výsledky.
3. Spusť `npm run verify` v adresáři `web/`.

**Soukromá data.** Git ignoruje adresáře `planetum/` se zdroji, modelem a prostředím Pythonu,
`plaud/` s osobními přepisy a `resources/` se spárovanými materiály a indexem. Zálohuj je samostatně.

[Dokumentace aplikace](web/README.md) · [Metodika a zdroje](web/README.md#metodika) ·
[Licence hvězdného katalogu](web/public/LICENSE)
