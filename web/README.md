# Horizon Academy

Český trenažér pro studenty astronomie. Veškerý obsah v adresáři web je určen pro klienta. Nahrávky, privátní odkazy a přepisy zůstávají mimo něj. Výsledky jsou určeny k samostudiu. Klient zná odpovědi a zadává si hodnocení, proto výsledky nepoužívejte k oficiální klasifikaci.

## Kurzy

Na `/` je rozcestník z `content/catalog.json`. [Návod k přidání kurzu](content/courses/README.md) popisuje soubory jednotlivých kurzů. Následující příklady se týkají AK1.

## Místní vývoj

Použijte Node.js 24 nebo novější a npm. V adresáři web spusťte `npm ci`, poté `npm run dev`. Před vydáním spusťte `npm run verify`. Tento příkaz postupně zkontroluje formátování, pravidla Oxlint včetně typů, TypeScript, testy a produkční sestavení.

- `npm run lint` zkontroluje kód, `npm run lint:fix` opraví automaticky řešitelné problémy.
- `npm run format` naformátuje soubory pomocí Oxfmt, `npm run format:check` jen zkontroluje jejich formát.

## Výběr otázek

Učení postupuje podle osnovy. V tréninku mají přednost nejdéle splatné otázky. Poté přichází nové zadání a nakonec dobrovolné opakování před termínem. Při stejné prioritě trénink střídá témata a okruhy a otázku losuje. Konkrétní odkaz otevře vždy zadanou úlohu.

Samostatná správná odpověď naplánuje opakování po 1, 3, 7, 14 a nakonec 30 dnech. Další správná odpověď před termínem zvýší počítadla pokusů a úspěchů, ale neposune termín ani sérii. Po chybě následuje opakování za 10 minut, po nápovědě za hodinu. Intervaly jsou pracovní nastavení aplikace.

## Místní ukládání a přenos

Odpovědi se ukládají do localStorage zvlášť pro každý kurz. AK1 používá původní klíč `ak1-demo-v1`. Zálohy bez označení kurzu lze načíst jen do AK1. Jeden profil prohlížeče na stejné adrese sdílí jeden pokrok. Na sdíleném zařízení používejte různé profily prohlížeče. Anonymní okna mohou výsledky po zavření smazat.

Na stránce Pokrok (`/progress`) se zobrazují grafy vybraného kurzu. V části Správa dat vyberte Exportovat JSON. Výchozí export zahrnuje celý profil se všemi otevřenými kurzy. Na cílovém zařízení otevřete Pokrok, zvolte Importovat JSON, zkontrolujte seznam kurzů a počty úloh a pokusů a potvrďte nahrazení. Import obnoví poslední hodnocení, počty pokusů a správných odpovědí, sérii úspěchů i příští termín opakování. Přenos nevyžaduje server. Před přechodem na jinou adresu webu včetně nasazení na Vercel exportujte data ze staré adresy.

Na Vercelu použijte web/ jako kořen projektu Next.js s package-lock.json. Pro ukládání nejsou nutné proměnné prostředí ani databáze.

## Dialogy a oznámení

V klientských komponentách používejte `app/ui/Modal.tsx` a `app/ui/Toast.tsx`. Texty patří do `i18n/cs.ts`.

```tsx
const [open, setOpen] = useState(false);
const notify = useToast();

return (
  <>
    <button aria-haspopup="dialog" onClick={() => setOpen(true)}>
      {title}
    </button>
    <Modal open={open} onClose={() => setOpen(false)} label={title}>
      <h2>{title}</h2>
      <button data-modal-focus onClick={() => setOpen(false)}>
        {ui.backup.cancel}
      </button>
    </Modal>
    <button onClick={() => notify({ title, caption, icon, href })}>{title}</button>
  </>
);
```

Nechte komponentu `Modal` připojenou i při zavírání. Přepínejte jen `open`, aby mohl doběhnout přechod. `label` je přístupný název, `data-modal-focus` označuje výchozí ovládací prvek. Volby `className`, `fullscreen`, `closeLabel` a `onAfterClose` upravují panel a jeho chování. Příklady jsou v `Badges.tsx`, `Backup.tsx` a `Cinema.tsx`.

`ToastProvider` v kořenovém rozvržení zobrazuje zprávy postupně. Funkce z `useToast()` vyžaduje jen `title` a vrací funkci pro předčasné zavření. `duration` udává čas v milisekundách (výchozí 6500, nula vypne automatické zavření). Při najetí myší nebo zaměření klávesnicí se odpočet zastaví.

## Úspěchy

V části Pokrok najdete odznaky konkrétního kurzu. Otevřením odznaku zobrazíte podmínky, postup a odkaz na procvičování nebo údaje o získání. Každá úloha se do daného cíle počítá jen jednou. Pozdější chyba odznak neodebere.

Pravidla v `app/achievements.ts` platí pro všechny kurzy. Nedosažitelné cíle se skryjí podle obsahu kurzu. Názvy a popisy jsou v `i18n/cs.ts`, ikony v `app/Badges.tsx`. Údaje o získání se přenášejí spolu s výsledky úloh. Starší výsledky se započítají bez data. Zkouškové odznaky vyžadují nové odevzdání, protože staré výsledky nerozlišovaly zkoušku a trénink.

## Přidání lekce

1. Doplňte zdrojový katalog podle ../tooling/README.md. Po aktualizaci ../resources/index.json spusťte ve web/ příkaz `npm run sync`. Do content/courses/ak1/lessons.json se exportují jen čísla, identifikátory, data a názvy hlavních lekcí.
2. Do `content/courses/ak1/questions.json` přidejte další objekt. Identifikátor `id` je trvalý klíč v localStorage i zálohách. Při úpravě textu, odpovědi nebo přesunu otázky jej neměňte. Jiná dovednost vyžaduje nové ID. ID vyřazených otázek už nepoužívejte. Původní výsledky zůstávají v záloze a při návratu stejného ID se opět zobrazí.
3. Pole `lesson` je číslo lekce. Režimy `mode` jsou 0 pro oblohu, 1 pro výpočty a 2 pro znalosti. V `answers` je první hodnota vzorová, další jsou uznávané alternativy. Číselné výsledky uvádějte jako řetězec s desetinnou tečkou, s jednotkou `unit` a absolutní odchylkou `tolerance`. U map je `map` kód souhvězdí, `blindTitle` zadání bez spojnic a `atlas` volitelný záznam do přehledu. Volitelné `emphasis` zvýrazní část zadání kurzívou.
4. Spusťte `npm run format` a `npm run verify`. Kontroluje se mimo jiné jedinečnost ID a odkazy na lekce a souhvězdí. Po změně JSON znovu sestavte nebo nasaďte aplikaci. Otázky jsou veřejné, soukromé odkazy do nich nevkládejte.

## Metodika

Krátké smíšené série střídají rozpoznávání, samostatný výpočet a slovní vybavení. Nejprve odpovězte zpaměti, po chybě přečtěte vysvětlení a později úlohu vyřešte znovu. U map při dalším pokusu mizí spojnice a mění se orientace. Jde o výřezy hvězdného katalogu, nikoli o simulaci místního obzoru. U výpočtů má nápověda jiná čísla než zadání. Úlohy na hmotnost a tíhu slouží jako cvičné příklady.

Výchozí intervaly po samostatném úspěchu jsou 1, 3, 7, 14 a 30 dnů, po nápovědě hodina a po chybě 10 minut. Jde o nastavitelné rozhodnutí návrhu v app/review.mjs, nikoli o vědecky určené optimum. Trénink upřednostňuje splatné položky a pak nové otázky. Při vyčerpání sady lze cvičit i před termínem. Zastoupení úloh neudává váhy u skutečného testu.

- [Ruitenburg a kol. 2026, meta­analýza výuky ve školách](https://link.springer.com/article/10.1007/s10648-026-10225-5)
- [Murray a kol. 2025, procvičování matematiky](https://www.aidanhorner.org/papers/Murrayetal_EdPsychReview_2025.pdf)
- [Hvězdy a spojnice D3-Celestial, Olaf Frohn](https://github.com/ofrohn/d3-celestial), licenční text je v public/LICENSE.

## Texty rozhraní

Uživatelské texty včetně hlášek, popisků pro čtečky a formátování hodnot patří do `i18n/cs.ts`. V komponentách používejte `ui` z `i18n/index.ts`. Pro zprávy s proměnnými přidejte do slovníku funkci s typovanými parametry. Další jazyk může implementovat stejný typ `Dictionary`.

Obsah kurzu se upravuje zvlášť v `content/courses/ak1/lessons.json`, `content/courses/ak1/learn.json` a `content/courses/ak1/questions.json`. Identifikátory otázek ani klíče úložiště se nepřekládají.

## Cesta od výkladu ke zkoušce

V Učení si student vybere kapitolu a téma. Odhad otevře výklad a označí nové téma jako rozpracované bez započítání pokusu. Závěrečná otázka se hodnotí stejným způsobem jako v Tréninku. Tlačítko Procvičit téma otevře návaznou úlohu, další úlohy pak pokračují ve stejné kapitole. Výsledky rozlišují výkon v závěrečných otázkách témat a v celé sadě tréninku. Upevnění vyžaduje samostatný úspěch po uplynutí intervalu od předešlého samostatného úspěchu.

Slepé mapy používají místní hvězdný katalog. Podle souboru `content/courses/ak1/fields.json` se promítnou sousední souhvězdí. Značka leží u středu hlavního obrazce, nejde o hranici souhvězdí. Jde o výukové výřezy oblohy bez místního horizontu. Vzor zkoušky je cvičný a nemá oficiální bodovou hranici. Vyhodnocení zapíše 12 výsledků jednou při odevzdání. Potvrzené odpovědi aktuální zkoušky se obnovují v rámci záložky přes sessionStorage. Záloha přenáší hodnocení, nikoli rozepsanou zkoušku.

### Spojnice podle přednášek AK1

Soubor [ak1-figures.json](tests/ak1-figures.json) uvádí u každého obrazce číslo lekce, čas záběru a posloupnosti hvězd podle katalogu Hipparcos (HIP). Každá dvojice sousedních čísel tvoří jednu spojnici. Při změně mapy nejprve ověřte tvar ve videu. Test porovnává tyto dvojice s kresbou v `public/constellations.lines.json` podle souřadnic v `public/stars.6.json`.

Obzor zakrývá konce dvou čar Kozoroha, část oblouku Jižní ryby a jižní část Eridanu. Tyto úseky vycházejí z [mapy Stellaria 0.20.4](https://raw.githubusercontent.com/Stellarium/stellarium/v0.20.4/skycultures/western/constellationship.fab) a shodují se i s [novější mapou](https://raw.githubusercontent.com/Stellarium/stellarium/master/skycultures/modern/index.json). U Velkého psa jsme do katalogu doplnili polohu [EZ CMa (HIP 33165)](https://simbad.u-strasbg.fr/simbad/sim-id?Ident=EZ+CMa) a [orientační jasnost a barvu](https://en.wikipedia.org/wiki/EZ_Canis_Majoris).

## Nová témata a odkazy

- Do `content/courses/ak1/chapters.json` přidejte pro číslo kapitoly krátký anglický název do adresy. V `content/courses/ak1/learn.json` má téma v rámci kapitoly jedinečné anglické `id`, cíl `goal`, zdroj `source`, odhad `prompt` s možnostmi `choices` a indexem `correct` od nuly, vysvětlení `why` a úkol `task`. Doplnit lze řešení `solution`, porovnání `frames` nebo interaktivní mapu přes otázku. Časy označují orientační místa v přepisech. Příklady a procvičování mohou téma rozvíjet nad rámec snímku.
- `question` je trvalé ID závěrečné úlohy. Závěrečná úloha i alespoň jedna návazná otázka v `content/courses/ak1/questions.json` na něj odkazují přes `topic`. Každé úloze přidělte nové, nepoužité kladné `number` pro veřejnou adresu. Toto číslo ani ID při přesouvání neměňte.
- U výpočtů s proměnnými hodnotami určuje `variant.kind` funkci v `app/course.ts`, `values` obsahuje přípustné vstupy. Text zadání a řešení používá značky `{n}` a `{result}`. U map vybírá `region` cílovou zkratku. Správná odpověď se počítá pro konkrétní variantu. Pořadí vstupů a původních výřezů zachovejte kvůli existujícím odkazům.
- Přímé adresy jako `/courses/ak1/learn/moon/phases/explore`, `/courses/ak1/practice/maps` a `/courses/ak1/exam` fungují díky pravidlům Next.js. Staré odkazy s parametrem tab se při načtení převedou. Před nasazením spusťte `npm run verify`.

### Hvězdné mapy a dovednosti

V části Průzkum má každé souhvězdí pět základních úloh z `content/courses/ak1/sky-skills.json`. Výklad neznámkuje. Zvolenou úlohu otevře přímo v Tréninku, kde má vlastní trvalé ID a termín opakování. V části Obloha lze vybrat jednu dovednost. Zkouška losuje slepou mapu, dovednost z druhého období, rozpoznání obrazce a další otázku bez opakování tématu.

Pro novou sadu doplňte ke každému `sky.code` všech pět hodnot `kind`. Pole `pins` obsahuje čísla HIP v pořadí kreslení, `highlight` indexy správných hvězd od nuly. Pro `between` určete v `ends` souhvězdí krajních hvězd. U `navigate` se `bearing` počítá od severu přes východ po 45° v bodě A. U `locate` je první bod hledaná hvězda a písmeno se losuje při spuštění.

Jasnosti vycházejí z [HYG 4.1](https://github.com/astronexus/HYG-Database/blob/main/hyg/README.md). Barvy podle B−V a velikosti světelných bodů jsou orientační. Pro kontrolu spusťte z kořene repozitáře `uv run --with astropy python tooling/check_sky.py cesta/hygdata_v41.csv`. Skript vzorkuje kratší oblouk mezi hvězdami podle [hranic IAU v Astropy](https://docs.astropy.org/en/stable/api/astropy.coordinates.get_constellation.html). Spojnice v obrázku jsou pomůcka k poznávání, hranice na nich neleží.

V kroku Odhad se volby při novém pokusu standardně zamíchají. Pro číselné nebo časové řady v `content/courses/ak1/learn.json` nastavte `"choiceOrder": "fixed"`. Volba `"keepLast"` ponechá poslední možnost (například „Obojí“) na konci. Pole `correct` vždy odkazuje na původní index od nuly. Pořadí rozpracovaného odhadu si karta prohlížeče pamatuje do odpovědi.

U úloh typu `locate` lze místo hvězdy zadat čtyři oblasti v poli `sky.areas`. Každá dvojice obsahuje rektascenzi a deklinaci ve stupních (ICRS). První dvojice určuje správnou polohu, ostatní tři slouží jako alternativy. Pole `pins` je v tom případě prázdné, `name` označuje objekt. Značky A–D mění pořadí při losování. Mapa zobrazuje okolní hvězdy, bez fotografií mlhovin a galaxií.

[Požadavky z přednášek AK1 a jejich pokrytí](../docs/ak1-pozadavky.md)
