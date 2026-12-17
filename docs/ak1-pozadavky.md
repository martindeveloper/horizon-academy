# AK1 · Co umět podle přednášek

Stav k 17. prosinci 2026. Podklady pokrývají lekce 1–10. K dispozici je 13 PDF, deset přepisů videí a sedm přepisů Plaud. U lekcí 1, 6 a 9 Plaud chybí. Lekce 11 zatím nemá podklady. Astrofotografie patří do bonusu.

## Jak s přehledem pracovat

V Učení si projdi výklad, vyřeš úkol v Průzkumu a odpověz zpaměti. Přes **Procvičit téma** pokračuj v Tréninku. U souhvězdí vyber v Průzkumu konkrétní objekt a zvol **Vyzkoušet v tréninku**. Poloha se hodnotí podle hvězd v okolí, pořadí písmen se losuje znovu.

Každý řádek níže spojuje téma a konkrétní kontrolní otázky pomocí trvalých ID. Sloupec Učení odkazuje na pole `question` v [tématech](../web/content/courses/ak1/learn.json). Tato otázka je vždy i v Tréninku. Další úlohy jsou v [otázkách](../web/content/courses/ak1/questions.json) a [mapách](../web/content/courses/ak1/sky-skills.json). Časy ukazují, kde hledat výklad v přepisu, mohou se mírně lišit od začátku věty.

## Co má při opakování přednost

- **Čísla zpaměti.** AU a parsek, hmotnost, rozměr a efektivní teplota Slunce, poloosa a výstřednost dráhy Merkuru, rovníkový poloměr a hmotnost Země, vzdálenost a relativní hmotnost Měsíce, přibližné rozměry Jupiteru. U hmotností můžeš použít zápis `2e30` nebo `2 × 10³⁰ kg`.
- **Vysvětlení a odvození.** Mocniny a řády, gravitační zákon, voda v mladém disku, diferenciální rotace, skleníkový jev, šíření seismických vln, viditelnost a pohyb Měsíce, dmutí, smyčka Marsu, polární čepičky a vlastnosti vodíku uvnitř Jupiteru.
- **Orientace.** Přednost mají oba seznamy souhvězdí. Vyzkoušej slepou mapu a pak ukaž stejné hvězdy na obloze. Nácvik v aplikaci nemůže ověřit, že se vyznáš venku. Orientace na Měsíci je procvičena slovně.
- **Rozlišení nároků.** Výslovné pokyny vyučujících doplňují příklady a souvislosti k pochopení látky. Přesné znění testu není známé. Vysvětlení modelu a kontrolní výpočet v tabulce automaticky neznamenají, že máš znát každý použitý údaj zpaměti.

## Doklady a vazby mezi částmi aplikace

### Lekce 1–3

Časy uvádějí video a za lomítkem Plaud (minuty od začátku jeho nahrávky). K první lekci Plaud chybí. První ID odkazuje na závěrečnou otázku tématu v Učení. Další ID označují samostatné otázky v Tréninku.

| Doklad | Co umět | Učení | Trénink |
|---|---|---|---|
| 1 · 00:35:48, str. 4, skripta str. 5 | Zopakovat kladné i záporné exponenty a porovnat řády. | powers | positive-power, order-ratio |
| 1 · 00:38:33, 00:45:27, str. 4–5 | Znát AU v km a pc v ly. Modré převody světelného roku jsou doporučené. | apply-au2, parsec, ly | au-definition, calc-convert, apply-parsec, light-year-km, light-year-au, apply-ly |
| 1 · str. 4, 00:45:04 | Úhlové jednotky, geometrie parseku. | parsec | angle-seconds, angle-hour, parsec-baseline, calc-parallax |
| 1 · 00:46:45–00:50:11, str. 5–7 | Průměr nebo poloměr Země, velikost a hmotnost Slunce. Model centimetrového Slunce je příklad pro srovnání. | earth-radius (6), stellar-scale, solar-size, solar-mass (3) | earth-diameter, neptune-orbit, proxima-model, solar-radius, solar-factor |
| 1 · skripta str. 12, 01:15:46–01:16:38 | Kontrolní otázky ke vztahu popisu a vysvětlení, hvězdokupám a pohledu do minulosti. | force (2), clusters, deep-field, cmb | gravity-origin, apply-clusters, nebula-shell, nebula-emission, lookback, cosmic-web, dark-matter, dark-energy |
| 1 · 01:26:40–01:28:20, 01:34:07–01:37:43 | České i latinské názvy, zkratky, hledání podle orientačních obrazců. Příklad Orla a správný název Pastýř. Postupně zkoušet i venku s otočnou mapou. | summer-triangle, spring-guide | eagle-code, swan-name, lyre-star, sky-regions, herdsman-name, virgin-star, lion-star |
| 2 · 00:39:59 / 40:00, 01:14:37 / 74:20, str. 6 a 17 | Výslovně si zapamatovat těkavost vody. Přísun části vody dopady je modelové vysvětlení. | snow, water-delivery | apply-snow, icy-impacts |
| 2 · 00:41:15 / 41:05–41:11, str. 7 | Newtonův gravitační zákon včetně hmotností a vzdálenosti. Z dvojice zákonů vyučující požaduje gravitaci. | force | calc-pull, gravity-mass, gravity-combined, gravity-origin |
| 2 · 00:14:46 / 14:29, 00:57:29 / 57:20, 01:02:17 / 62:01, str. 3 a 14–16 | Souvislosti a příklady k rozdělení momentu hybnosti, růstu, rezonanci a zbytkům disku. | disk, growth, migration | disk-orbits, disk-direction, disk-angular, grain-bond, orbit-resonance, belt-remnant, cloud-remnant |
| 3 · 00:11:36–00:12:29 / 10:49–11:56, str. 6 | Z tabulky stačí zaokrouhleně 2 × 10³⁰ kg, průměr 1,4 milionu km nebo poloměr 700 tisíc km a efektivní teplota 5 800 K. | solar-mass, solar-size | solar-power, solar-factor, solar-multiple, solar-radius, solar-temperature |
| 3 · 00:19:38 / 19:12, str. 6–7 | Vědět, že se rychlost rotace mění s šířkou i hloubkou. Přesné periody nejsou požadované. | solar-rotation | solar-equator, solar-depth |
| 3 · 00:57:36–00:59:15 / 56:42–58:49, str. 12 | Rozlišit stoupající a klesající plazma. Dopplerův jev je příklad pozorování proudů. | granule | granule-rise, granule-shift, apply-granule |

Ostatní čísla v úvodu, celé životopisy objevitelů, vzorec Coulombova zákona ani celá tabulka Slunce nejsou označeny jako povinné memorování. Skripta Úvod na str. 12 vycházejí z předchozího ročníku. Kontrolní otázky slouží k procvičení, nejsou potvrzeným zadáním testu. U chybně přepsané jednotky průměru Slunce rozhoduje str. 6 a následné zopakování v 00:12:29. Latinské názvy a zkratky doplňuje [seznam IAU](https://www.iau.org/IAU/Astronomy-FAQs/Constellations.aspx).

### 4 a 10 – podzimní a zimní obloha

Oba seznamy pro AK I mají jednu stranu. Časy ve videu a v Plaudu se počítají od začátku příslušného záznamu. Zápis `sky-*` označuje sadu ID se zkratkou souhvězdí místo hvězdičky.

| Doklad | Co procvičit | Učení – ID vybavení | Trénink – příklady ID |
|---|---|---|---|
| 4 video 01:37, 03:22–04:43, 38:31–41:14, Plaud 07:22–07:55 | Jít ven včas, orientovat mapu, odhadnout úhel rukou, najít čtverec → Andromedu → Persea, W a domeček. | `sky-orientation`, `zenith` | `hand-span`, `setting-season`, `find-Peg`, `between`, `find-Per`, `find-Cas`, `find-Cep` |
| 4 Plaud 07:22, 13:57–16:39, 22:14, video 19:20–21:34. 10 video 27:35, 42:12, 45:38–46:30, Plaud 90:07–90:20 | Poznat vyznačenou hvězdu, jmenovat souhvězdí, český a latinský název, zkratku a hlavní hvězdy. Slepá mapa i ukázání na obloze. Obě PDF vymezují 12 + 8 souhvězdí. | `sky-*` pro Peg, And, Per, Cas, Cep, Ari, Psc, Aqr, Cap, Tri, Cet, PsA a Tau, Ori, CMa, CMi, Gem, Aur, Lep, Eri | `find-*`, `code-*`, `latin-*` při jiném názvu, `star-*`, `locate-*`, `bright-*`, `between-*`, `navigate-*`, `connect-*` |
| 4 video 19:20–21:04, Plaud 15:13–15:49 | Číst řecké písmeno a genitiv, rozpoznat Berana (Aries, Ari). Alfa nemusí být nejjasnější, viz Enif a katalog HYG. | `star-designations`, `magnitudes` | `bayer-order`, `bayer-ram`, `bayer-square`, `bayer-andromeda`, `bright-Peg` |
| 4 video 39:24–39:53, 41:38–42:36, Plaud 25:29, podzimní PDF | χ a h mezi W a Mirfakem, M31 od Mirachu, Beran, škopíček po úhlopříčce, Ryby, typy objektů, Algol. | `sky-Per`, `sky-And`, `sky-Aqr`, `sky-Psc`, `sky-Tri`, `sky-Peg` | `double-cluster`, `galaxy-path`, `eclipsing-eye`, `find-Ari`, `water-jar`, `fish-crossing`, `pegasus-cluster`, `aquarius-cluster`, `triangle-galaxy`, `andromeda-galaxy` |
| 4 Plaud 17:14. 10 video 35:36–39:02 | Planeta může na mapě chybět. Polárka podle zadních kol Velkého vozu. Výška pólu a nezapadající hvězdy. | `ecliptic`, `pole` | `wandering-light`, `pointer-star`, `pointer-distance`, `apply-pole` |
| 10 video 25:43–26:37, 29:45, 37:15–38:10, 42:12–42:59, Plaud 37:10–37:34 | Pozorovat Orion, ukázat M42 v meči a Plejády v Býku. Odlišit Hyády a Malý vůz. | `sky-Ori`, `sky-Tau` | `find-Ori`, `find-Tau`, `sword-cloud`, `tiny-dipper`, `bull-face`, `orion-emission`, `pleiades-type` |
| 10 video 31:36, Plaud 21:30–22:18, zimní PDF | Sedm hvězd mnohoúhelníku včetně obou hlav Blíženců. Pomůcka P–P a C–C. | `bright`, `sky-Gem` | `winter-polygon`, `gemini-neighbor`, `apply-bright` |

**Meze zkoušení.** Učitel nechce přesný průběh hranic ani všech 88 souhvězdí (4 Plaud 13:19, 22:14). Ještěrka, Jednorožec, Lodní záď a Kompas jsou mimo oba seznamy (4 Plaud 80:59, 10 Plaud 22:24, 72:21 a video 44:50–45:16). Zajíc je v komentáři pro zájemce, ale v zimním PDF je uveden. Zůstává i Kozoroh z podzimního seznamu. Podrobné názvy z HYG nad rámec tabulek jsou navíc, zejména Sadalmelik a Sadalsuud (10 Plaud 08:12–08:34). Není doložen požadavek vyjmenovat samostatně všechny genitivy. Typy objektů vycházejí ze seznamů, PM je pouze v legendě.

**Hledání objektů na slepé mapě.** Všech 20 hvězd uvedených v obou seznamech má vlastní úlohu pro určení polohy. Sirrah je v mapě Alpheratz, Mirrah je Mirach a Alamak je Almach. Mimo ně si procvičíš osm objektů z tabulek.

| Výběr pro AK I | Učení | Trénink |
|---|---|---|
| Podzim · M31, M33, M15, M2, dvojitá hvězdokupa | sky-And, sky-Tri, sky-Peg, sky-Aqr, sky-Per | area-m31, area-m33, area-m15, area-m2, area-double |
| Zima · M42, Plejády, Hyády | sky-Ori, sky-Tau | area-m42, area-m45, area-hyades |

Středy oblastí jsou zaokrouhlené polohy J2000 podle [Messierova katalogu](https://messier.lamost.org/seds/seds.org/messier/en/data.html), [katalogu Hyád](https://messier.lamost.org/seds/seds.org/messier/en/xtra/ngc/hyades.html) a [poloh obou hvězdokup v Perseovi](https://www.deepskycorner.ch/obj/ngc869.en.php). U dvojice se používá střed mezi hvězdokupami. Fotografie objektů na hvězdné mapě nejsou.

### Lekce 5–7

Časy V označují video, P přepis Plaud. U Země je k dispozici jen video a prezentace. ID v prvním sloupci otázek patří k vybavení z paměti v Učení i do Tréninku. Poslední sloupec uvádí navazující otázky.

| Lekce, PDF a záznam | Co umět | Učení | Další Trénink |
|---|---|---|---|
| 5 s. 2, 6 · V 00:08:47, 00:31:47–00:35:33 · P 08:51, 38:30–41:55 | Poloosa Merkuru asi 0,4 AU, výstřednost asi 0,2, odvození obou krajních vzdáleností, sklon | mercury-axis | mercury-eccentricity, perihelion-distance, aphelion-distance, steepest-orbit |
| 5 s. 2–4 · V 00:13:44–00:17:50 · P 13:33–17:40 | Přechody, elongace, viditelnost, obě konjunkce, opozice | inner, elong, lower-conjunction | apply-inner, apply-elong, mercury-elongation, upper-conjunction, opposition-angle |
| 5 s. 6, 15, 17 · V 00:31:20, 01:17:57, 01:29:45 · P 39:52, 84:36, 96:50 | Odlišit otočku od slunečního dne, vysvětlit skleníkový jev | resonance, retro, hot | apply-resonance, apply-retro, apply-hot, greenhouse-process |
| 6 s. 3–4 · V 00:18:31–00:19:47, 00:28:01–00:29:53 | 150 milionů km, rovníkový poloměr 6 378 km, hmotnost 6 × 10²⁴ kg, hustota | earth-radius, year | earth-axis-length, earth-diameter, earth-full, earth-mass-power, earth-mass-factor, densest-planet, apply-year |
| 6 s. 4–6, 10 · V 00:34:08–00:35:55, 00:38:50, 00:55:16 | Vazby mezi složením a táním, vlnami P a S, kapalným jádrem a magnetickým polem | plates, waves, aurora | sulfur-melting, water-melting, first-wave, apply-waves, earth-dynamo |
| 6 s. 7–9 · V 01:00:34, 01:16:30, 01:24:36–01:26:24 | Změny složení, rozptyl, lom, seeing, půlstupňový kotouč | gas, scatter, refraction | air-composition, apply-scatter, horizon-shift, angular-disc, seeing |
| 7 s. 3, 5 · V 00:04:16–00:04:43, 00:35:10 · P 04:00, 60:23 | Asi 380 tisíc km, hmotnost 1/81 nebo odhadem 1/80 Země, odvodit řád | moon-distance, perigee | moon-mass-ratio, moon-mass-order, apply-perigee |
| 7 s. 3 · V 00:01:20, 00:15:43–00:19:06 · P 15:00–38:51 | Východy ve čtyřech fázích, večerní pozorování reliéfu, výška podle roční doby. Projekce je podrobnější v Plaudu | phase, moonrise, winter-moon | apply-phase, new-rise, full-rise, last-rise, crater-evening, spring-quarter, autumn-quarter, equator-west |
| 7 s. 4 · V 00:26:41–00:30:46 · P 51:44–55:57 | Nejkratší je drakonický měsíc. Srovnat periody a výchozí body, pochopit návrat zatmění | sidereal, shortest-month | luna, perigee-month, equinox-month, longest-month, eclipse-cycle |
| 7 s. 6, 8–9 · V 00:41:35, 00:51:31–00:52:46, 00:55:37 · P 66:34, 76:33–77:50, 80:38 | Energetická podmínka zachycení, Moře klidu a krizí, Oceán bouří, stáří paprsků. Orientace se procvičuje slovně | impact, maria, tranquility | lunar-capture, apply-impact, lunar-ocean, crisis-map, crater-rays |
| 7 s. 12 · V 01:07:09, 01:14:37 · P 92:11, 100:00 | Dvě výdutě a dva přílivy v modelu, brzdění Země, vzdalování o centimetry ročně | tide | apply-tide, tide-count, moon-recession, tidal-braking |

**Meze a rozpory.** V 5 (00:16:58, 00:38:35) odsouvá kvadraturu a nevyžaduje vzorce momentu setrvačnosti. V 5 v 00:35:06 zaměňuje výstřednost s poloosou, P 39:01 a snímek 6 je rozlišují. Rotace Venuše trvá [243 dní podle NASA](https://science.nasa.gov/venus/venus-facts/), navzdory údaji 234 v kurzu. V 6 nevyžaduje přesný polární poloměr, refrakci nechává částečně na uvážení. V 7 v 00:26:41 a 00:28:06 nevyžaduje přesnou délku drakonického měsíce ani značky uzlů. Hmotnost v kg se odvozuje. U P 35:14 vychází 40 − 23,5 = 16,5°, nikoli 26,5°. U vzdalování Měsíce se uznává jak odhad přednášejícího 3,5 cm, tak [3,8 cm podle NASA](https://science.nasa.gov/wp-content/uploads/2023/05/ladee-press-kit-08292013.pdf#page=6).

### Lekce 8–9

| Doklad | Co umět | Učení | Trénink |
|---|---|---|---|
| 8 · str. 2–3, video 00:12:32–00:14:45, Plaud 14:44 | Vysvětlit vznik smyčky Marsu při předbíhání Zemí. Určit změnu zdánlivého směru. | opposition, mars-loop | apply-opposition, mars-retrograde |
| 8 · str. 3, video 00:15:14–00:18:20 | Historické souvislosti pozorování Marsu. | opposition | mars-observer, mars-copernicus |
| 8 · str. 4–5, video 00:34:36–00:35:01, Plaud 34:44 | Srovnat s průměrem a hmotností Země. Pomůcka je polovina a desetina. | mars-scale | mars-diameter, mars-scale |
| 8 · str. 8, video 00:56:41–00:57:30, Plaud 56:21 a 57:36 | Vysvětlit sezónní změny čepiček a vztah k pevnému CO₂. | rust, mars-seasons | apply-rust, mars-summer |
| 9 · str. 3–4, video 00:18:13–00:19:26 | Diferenciální rotace. Vybavit si průměr 140 tisíc km nebo jej odvodit jako 11 průměrů Země. Hmotnost je doplňující srovnání. | jupiter-rotation, jupiter-size | jupiter-equator, jupiter-earth, jupiter-flat, jupiter-mass |
| 9 · str. 4, video 00:23:44, 00:31:23–00:33:38 | Vysoký tlak, vodivost kapalného kovového vodíku a vznik magnetického pole. | giant | apply-giant, jupiter-liquid, jupiter-dynamo |
| 9 · str. 5, video 00:41:46–00:47:57 | Rozumět albedu, infračervené anomálii a uvolnění energie při smršťování planety. Výpočet se zadaným vzorcem je prohlubující příklad. | jupiter-energy | jupiter-albedo, jupiter-temperature, jupiter-infrared |

U Jupiteru v 01:07:13 lektor výslovně vyřazuje členění prstenců a jejich velikosti. V příkladu s rovnovážnou teplotou používáme [model pro rovnoměrné vyzařování](https://astro.swarthmore.edu/astro94/reading/RP_ch8.pdf#page=5). Pro zadaný tok a albedo vyjde přibližně 101 K. Snímek uvádí orientačně 105 K. Úloha očekává výsledek zadaného výpočtu. Teplota konkrétní vrstvy atmosféry není rovnovážná teplota celé planety.

## Další lekce

U každého nového pokynu uveď lekci, čas, očekávanou znalost, téma a aspoň jednu hodnotitelnou úlohu. Výslovné výjimky si poznamenej zvlášť. Při rozporu v přepisu ověř číslo a jednotku na snímku a v druhém záznamu. Existující ID a čísla úloh zachovej kvůli pokroku a odkazům.
