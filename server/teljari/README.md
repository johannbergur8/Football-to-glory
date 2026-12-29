# Teljari

Lítill þjónn sem telur nafnlaust hve margir opna leikinn, hefja feril eða áskorun og spila leik. Hann keyrir sem Cloudflare Worker (`hlidarlinan-teljari`) með D1-gagnagrunni með sama nafni. Leikurinn sjálfur þarf hann ekki: svari þjónninn ekki gerist ekkert.

## Hvað er talið

Leikurinn (`dist/teljari.js`) sendir eitt af þremur atvikum:

| Atvik | Hvenær |
|---|---|
| `open` | Leikurinn opnaður. Einu sinni fyrir hvern flipa; endurhleðsla telst ekki aftur. |
| `career` | Ferill eða áskorun hafin á byrjunarskjánum. |
| `match` | Leikur kláraður, líka æfingaleikir og leikir í áskorunum. Vinadeildin er ekki talin. |

Með hverju atviki fylgja fjögur já/nei-merki: er þetta í fyrsta sinn í dag, þessa viku, þennan mánuð og yfirleitt í þessum vafra. Vafrinn veit það af því að hann man hvaða dag hvert atvik var síðast talið (í `localStorage`, undir `ahl_talning`). Ekkert auðkenni er búið til eða sent, og engar vafrakökur eru notaðar.

Þjónninn geymir eina röð á dag fyrir hvert atvik með samtölum (sjá `schema.sql`). Hann geymir engar IP-tölur, engin nöfn og ekkert um einstaka vafra.

Ekki talið:

- útgáfan á claude.ai og aðrar síður en GitHub-síðan
- vafrar sem biðja um að vera ekki raktir (Do Not Track eða Global Privacy Control)
- leitarvélar og sjálfstýrðir vafrar
- þeir sem slökkva á „Nafnlaus talning“ í stillingum leiksins

Talinn er vafri, ekki manneskja. Sami maður í síma og tölvu telst tvisvar, og sá sem hreinsar vafrann telst aftur sem nýr.

## Skrár

| Skrá | Hlutverk |
|---|---|
| `worker.js` | Þjónninn. `POST /t` tekur við talningu, `GET /tolur` skilar tölunum sem JSON (þarf lykil) og `GET /` er tölusíðan. |
| `sida.html` | Tölusíðan. Hún fylgir þjóninum sem textaeining og sækir `/tolur` með lyklinum. |
| `schema.sql` | Taflan í gagnagrunninum. |
| `prof.mjs` | Próf sem keyra þjóninn í staðbundnu Workers-umhverfi. |

## Stillingar þjónsins

| Heiti | Tegund | Hlutverk |
|---|---|---|
| `DB` | D1 | Gagnagrunnurinn `hlidarlinan-teljari`. |
| `LYKILL` | leyndarmál | Lykillinn að tölunum. Hann er hvergi í kóðanum. |
| `UPPRUNI` | texti | Síður sem mega senda talningu, aðskildar með kommu. |

Beiðnaskráning Cloudflare (invocation logs) og rakning (traces) eru hafðar af, því þær skrár geta geymt IP-tölur. Villur eru skráðar. `compatibility_date` er 2026-12-29.

## Tölusíðan

Síðan er á https://hlidarlinan-teljari.johannbergur8.workers.dev/. Lykillinn er settur aftan við `#` í slóðinni í fyrsta sinn. Síðan geymir hann þá í vafranum og tekur hann úr slóðinni. Án lykils sýnir hún engar tölur.

## Prófa

    npm i miniflare@4
    node prof.mjs
