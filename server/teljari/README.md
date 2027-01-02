# Teljari

Lítill þjónn sem telur nafnlaust hve margir opna leikinn, hefja feril eða áskorun og spila leik. Hann keyrir sem Cloudflare Worker (`hlidarlinan-teljari`) með D1-gagnagrunni með sama nafni. Leikurinn sjálfur þarf hann ekki: svari þjónninn ekki gerist ekkert.

## Hvað er talið

Leikurinn (`dist/teljari.js`) sendir eitt af tólf atvikum:

| Atvik | Hvenær |
|---|---|
| `open` | Leikurinn opnaður. Endurhleðsla telst ný heimsókn en ekki nýr gestur. |
| `career` | Ferill eða áskorun hafin á byrjunarskjánum. |
| `strax` | Ferill hafinn með „Spila strax“. Telst líka sem `career`. |
| `start` | Leikur hafinn, horft á hann eða spilaður hratt. Talið frá 30. desember 2026. |
| `match` | Leikur kláraður, líka æfingaleikir og leikir í áskorunum. Vinadeildin er ekki talin. |
| `hattur` | Ferill hafinn með stóra takkanum á forsíðunni, þar sem liðið er dregið. Telst líka sem `strax` og `career`. |
| `horfa` | Byrjað að horfa á leik (ekki hröð úrslit). |
| `m15`, `half`, `horfd` | Horft fram á 15. mínútu, fram að hálfleik og til enda. |
| `aftur` | Leik haldið áfram sem hafði lokast í miðju kafi. |
| `d3` | Horft á leik í þrívídd. |
| `timabil` | Heilt tímabil klárað. Talið frá 2. janúar 2027. |
| `deilt` | Ýtt á að deila, afrita eða sækja mynd í deiliglugganum. Talið frá 2. janúar 2027. |

Atvikin frá `hattur` niður í `d3` eru talin frá 31. desember 2026 og send mest einu sinni í hverri heimsókn.

Aðeins heiti atviksins er sent og ekkert er geymt í vafranum. Ein undantekning: slökkvi gestur á talningunni man vafrinn það val.

Til að telja hvern gest einu sinni á dag býr þjónninn til hakk (SHA-256) úr slembisalti dagsins, IP-tölu og tegund vafra. IP-talan sjálf er aldrei geymd. Hökkunum og saltinu er eytt með tímasettri keyrslu rétt eftir miðnætti, og án saltsins er ekki hægt að tengja gest á milli daga. Þess vegna er hvorki hægt að sjá hve margir ólíkir gestir komu í viku eða mánuði né hve margir eru nýir. Eftir standa samtölur dagsins (sjá `schema.sql`).

Ekki talið:

- útgáfan á claude.ai og aðrar síður en ahlidarlinunni.pages.dev og GitHub-síðan
- vafrar sem biðja um að vera ekki raktir (Do Not Track eða Global Privacy Control)
- leitarvélar og sjálfstýrðir vafrar
- þeir sem slökkva á „Nafnlaus talning“ í stillingum leiksins

Gestur er sama nettenging og sami vafri innan dagsins. Sami maður í síma og tölvu telst tvisvar, en tveir á sama neti með alveg eins vafra teljast einn.

## Ábendingar

Undir „Senda ábendingu“ í leiknum skrifar spilari texta og sendir sjálfur (`dist/abending.js`). Með fylgja útgáfa leiksins, gróft heiti tækis og vafra, hvar í leiknum textinn var skrifaður og síðasta villa ef einhver var. Spilari getur skrifað nafnið sitt á Facebook ef hann vill heyra af breytingunni; það fer þá aftast í textann og er eytt með honum. Hvorki IP-tala, hakk né ferillinn er geymt með textanum.

Hver gestur getur sent fimm á dag, auk þrjátíu leiðréttinga á stöðum leikmanna, og alls er tekið við 400 á dag. Ábending er geymd þar til eigandinn eyðir henni, þó aldrei lengur en í ár.

Hver ábending ber slembinúmer sem vafri spilarans býr til. Þegar eigandinn ýtir á „Svara“ á tölusíðunni birtist svarið í leiknum næst þegar hann er opnaður í sama vafra (`POST /svor`). Númerið er nýtt fyrir hverja ábendingu og tengir þær ekki saman.

## Skrár

| Skrá | Hlutverk |
|---|---|
| `worker.js` | Þjónninn. `POST /t` tekur við talningu, `POST /a` við ábendingum úr leiknum, `POST /svor` skilar svari við ábendingu, `GET /tolur` skilar tölum og ábendingum sem JSON og `POST /abending` merkir ábendingu lokna eða eyðir henni (bæði þurfa lykil) og `GET /` er tölusíðan. |
| `sida.html` | Tölusíðan. Hún fylgir þjóninum sem textaeining og sækir `/tolur` með lyklinum. |
| `schema.sql` | Töflurnar í gagnagrunninum. |
| `prof.mjs` | Próf sem keyra þjóninn í staðbundnu Workers-umhverfi. |

## Stillingar þjónsins

| Heiti | Tegund | Hlutverk |
|---|---|---|
| `DB` | D1 | Gagnagrunnurinn `hlidarlinan-teljari`. |
| `LYKILL` | leyndarmál | Lykillinn að tölunum. Hann er hvergi í kóðanum. |
| `UPPRUNI` | texti | Síður sem mega senda talningu, aðskildar með kommu. |

Tímasett keyrsla (cron `5 0 * * *`) eyðir gögnum gærdagsins. Beiðnaskráning Cloudflare (invocation logs) og rakning (traces) eru hafðar af, því þær skrár geta geymt IP-tölur. Villur eru skráðar. `compatibility_date` er 2026-12-29.

## Tölusíðan

Síðan er á https://hlidarlinan-teljari.johannbergur8.workers.dev/. Lykillinn er settur aftan við `#` í slóðinni í fyrsta sinn. Síðan geymir hann þá í vafranum og tekur hann úr slóðinni. Án lykils sýnir hún engar tölur.

## Prófa

    npm i miniflare@4
    node prof.mjs
