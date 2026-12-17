# Příprava materiálů

Příkazy spouštějte z kořene repozitáře. Pro místní zpracování je potřeba Python 3.12 na Apple Silicon, FFmpeg včetně ffprobe, Node.js a curl.

```sh
mkdir -p planetum plaud resources
python3.12 -m venv planetum/.venv
source planetum/.venv/bin/activate
python -m pip install -r tooling/planetum/requirements.txt
hf download mlx-community/whisper-large-v3-mlx --local-dir planetum/model
```

## Přidání lekce

1. Do `tooling/resources/catalog.tsv` přidejte ID, datum ve formátu RRRR-MM-DD, název a případně poslední část adresy příspěvku. Pole oddělte tabulátory. ID ve tvaru `12-saturn` označuje hlavní lekci. Ostatní položky jsou bonusové.
2. Do soukromého souboru `planetum/files` přidejte řádek ve tvaru `ID YOUTUBE_ID snimky.pdf KLIC_SOUBORU`. Dvojice názvu PDF a klíče Circle lze opakovat nebo vynechat. Používejte pouze zdroje, ke kterým máte přístup.
3. Přepisy Plaud ukládejte do `plaud/` jako `MM-DD název.txt`. Pro ruční párování lze v pátém sloupci místního katalogu uvést název souboru nebo pomlčku pro vynechání. Soukromé názvy před commitem odstraňte.
4. V aktivním prostředí spusťte potřebné kroky.

```sh
python tooling/planetum/fetch.py video pdf
python tooling/planetum/transcribe.py
python tooling/planetum/verify.py
python tooling/resources/sync.py
python tooling/resources/check.py
npm --prefix web run sync
```

Přepis průběžně ukládá dávky a po opětovném spuštění pokračuje. Při změně modelu aktualizujte také jeho údaje v `sync.py`. Kontrola porovnává otisky SHA-256 zdrojů a kopií. Časy ve videu a v přepisu Plaud mají nezávislé počátky.

Index `resources/index.json` zůstává místní. Web přebírá jen ID, čísla, data a názvy hlavních lekcí. Otázky a výklad doplňte podle [návodu aplikace](../web/README.md).

## Kontrola hvězdných map

V kořeni repozitáře spusťte `uv run --with astropy python tooling/check_sky.py`. Skript ověří značky, středy výřezů a příslušnost hvězd k souhvězdím pomocí hranic IAU. Výjimky jsou společné vrcholy obrazců Alpheratz (Andromeda) a Elnath (Býk). Spojnice jsou studijní pomůcka, ne hranice souhvězdí.

Pro kontrolu poloh podle katalogu [HYG 4.1](https://github.com/astronexus/HYG-Database/tree/main/hyg/CURRENT) přidejte za příkaz cestu k souboru `hygdata_v41.csv`. V katalogu webu je navíc proměnná Mira (HIP 10826) s referenční jasností 6,47 mag. V obrazci Eridanu je vynechána π Ceti. Souřadnice v `web/content/courses/ak1/anchors.json` jsou rektascenze a deklinace ve stupních. Po přidání nového souhvězdí ověřte také identifikátor HIP v `web/tests/sky.test.mjs` a spusťte `npm --prefix web run verify`.
