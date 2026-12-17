# Přidání kurzu

1. V [katalogu](../catalog.json) přidejte záznam podle AK2. Použijte jedinečné `id` začínající malým písmenem, dále jen malá písmena bez diakritiky, číslice a pomlčky. Stav `planned` zobrazí kartu bez odkazu. `code` je krátká značka, `title` název, `description` popis a `illustration` motiv z Atlasu (7 pro Měsíc, 9 pro Jupiter, `"galaxy"` pro spirální galaxii). Volitelně přidejte ročník `year` a vlastní úvod `intro`.
2. Založte složku `web/content/courses/<id>/`. Pro AK2 už existuje. Připravte čtyři soubory podle příkladu níže. Do repozitáře patří vlastní studijní obsah bez soukromých odkazů a nahrávek.
3. Pro místní kontrolu přepněte stav na `open` a ve složce `web` spusťte `npm run verify`. Zkontrolujte kurz na `/courses/<id>`. Do nasazení vraťte stav `planned`, pokud má kurz ještě zůstat zavřený. Sestavení načítá pouze otevřené kurzy.

## Nejmenší funkční kurz

### lessons.json

```json
[{ "id": "intro", "number": 1, "title": "Naše hvězda" }]
```

Seznam lze také vygenerovat příkazem `npm run sync -- ak2` ze souboru `../resources/ak2/index.json`. Jinou cestu předejte za ID kurzu. Příkaz přepíše seznam lekcí. Bez parametrů zpracuje původní `../resources/index.json` pro AK1.

### chapters.json

```json
{ "1": "sun" }
```

Číslům lekcí přiřaďte jedinečné anglické názvy do adres. Název `recall` je vyhrazený.

### learn.json

```json
[
  {
    "id": "stars",
    "question": "nearest",
    "title": "Nejbližší hvězda",
    "goal": "Rozlišit hvězdu a planetu.",
    "source": "Lekce 1",
    "prompt": "Které těleso září díky jaderné fúzi?",
    "choices": ["Země", "Slunce"],
    "correct": 1,
    "why": "V jádru Slunce se slučují jádra vodíku. Země odráží sluneční světlo.",
    "task": "Vysvětli, proč vidíme Měsíc.",
    "solution": "Měsíc odráží světlo Slunce."
  }
]
```

`correct` je index od nuly. `id` určuje poslední část adresy tématu, zde `learn/sun/stars`. Pole `question` odkazuje na hlavní otázku tématu.

### questions.json

```json
[
  {
    "id": "nearest",
    "topic": "nearest",
    "number": 1,
    "lesson": 1,
    "mode": 2,
    "title": "Která hvězda je nejblíž Zemi?",
    "answers": ["Slunce"],
    "hint": "Vidíš ji ve dne.",
    "explain": "Země obíhá kolem Slunce.",
    "source": "Lekce 1"
  }
]
```

Další otázky ke stejnému tématu mají vlastní `id` a `number`, ale stejný `topic` a `lesson`. Režim `mode` je 0 pro oblohu, 1 pro výpočty a 2 pro znalosti. Datové typy jsou v [data.ts](../data.ts) a [deck.ts](../deck.ts).

## Volitelná rozšíření

- Pro zkoušku přidejte `exam.json`. Například `{"note":"Za správnou odpověď získáš bod.","sections":[{"mode":2,"count":1,"description":"Pojmenuj hvězdu."}]}`. Každý režim použijte nejvýše jednou. Potřebujete alespoň tolik různých témat v daném režimu, kolik žádáte úloh. Volba `seasons` zapíná speciální výběr AK1 se dvěma sezónními mapami a třemi částmi po čtyřech úlohách.
- Mapy využívají `anchors.json`, skupiny slepých map `fields.json` a doplňující úlohy `sky-skills.json`. Hvězdný katalog je společný. Příklady najdete v [AK1](ak1/).
- Po vydání zachovejte ID kurzu i otázek a čísla úloh kvůli výsledkům a odkazům. Společný místní profil uchovává výsledky a rozpracované zkoušky odděleně podle kurzu. Staré odkazy bez předpony kurzu a zálohy bez ID patří k AK1.
