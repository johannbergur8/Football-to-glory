# Á hliðarlínunni (On the Touchline)

Fótboltastjóraleikur í vafra (útgáfa 2). Ferillinn hefst 1. janúar 2026 og þú færir tímann áfram með Áfram-hnappnum. Hver leikur er hermdur í heilar 90 mínútur, leikmannamarkaðurinn fylgir raunverulegum félagaskiptagluggum og þú þarft að vinna þig upp þjálfarastigann. Leikurinn er á ensku sjálfgefið en hægt er að skipta yfir á íslensku í stillingum. Ferillinn vistast í vafranum.

## Spila í tölvu

Afþjappaðu pakkanum, opnaðu skipanalínu í möppunni sem inniheldur README.md og keyrðu með Python 3:

    python3 -m http.server 8000 --bind 127.0.0.1 --directory dist

Í Windows má nota `py -3` í stað `python3`. Opnaðu http://127.0.0.1:8000 í vafra. Stöðvaðu þjóninn með Ctrl+C. Leikurinn þarf engan bakenda. Google Fonts sækir Poppins og DM Sans yfir netið.

## Möppuskipan

| Mappa | Hlutverk |
|---|---|
| dist/ | Leikurinn sjálfur (vefrót). util.js (hjálparföll, dagsetningar, þýðingarfall), i18n.js (íslensk þýðing), data.js (lönd, deildir, gluggar, leikkerfi), world.js (leikmenn, félög, virði, laun, leikjadagskrá, vistun), engine.js (hermun leikja), market.js (félagaskipti og samningar), career.js (dagatal, fjármál, stjórn, störf, tímabilaskipti), ui.js (skjáir), matchui.js (leikur í beinni), app.css (útlit, ljóst og dökkt). |
| worker/ | shop.mjs inniheldur frumkóða búðarþjónsins. build.py les HTML-, CSS- og JS-skrár úr dist/ og sameinar þær og búðarþjóninn í server/index.js. |
| server/ | Tilbúinn netþjónspakki. index.js er inngangsskrá fyrir Workers-umhverfi sem útvegar R2-geymslu með tenginafninu BUCKET. |
| server/teljari/ | Nafnlaus teljari fyrir opinberu síðuna (Cloudflare Worker og D1): hve margir opna leikinn, hefja feril og spila leik. Sjá README.md þar. |
| tests/ | engine.cjs hermir marga leiki og sýnir tölfræði. gap.cjs mælir getumun milli deilda. career.cjs keyrir feril í marga daga. shop.mjs prófar búðarþjóninn. load.cjs hleður leikskránum í Node. |
| eldri-utgafa/ | v1/ er fyrri útgáfa leiksins ásamt gömlu prófunum. wagers.js er sögulegt eintak frá því fyrir brottnám veðmála. |
| .openai/ og dist/.openai/ | Stillingar úr fyrri hýsingu, með verkefnisauðkenni og heiti gagnageymslu. |

## Byggja netþjóninn

Keyrðu úr rót eftir breytingu á framenda eða worker/shop.mjs:

    python3 worker/build.py

Úttakið er server/index.js. Breytingar á þeirri skrá beint yfirskrifast við næstu byggingu. Við nýja hýsingu skaltu velja server/index.js sem Worker-inngang og tengja R2-geymslu sem BUCKET. GitHub Pages getur birt framendann úr dist/ en keyrir ekki Worker.

## Keyra prófin

Með Node.js 22 eða nýrra skaltu keyra úr rót:

    node tests/engine.cjs 40
    node tests/gap.cjs
    node tests/career.cjs eng 1 300
    node tests/shop.mjs

engine.cjs sýnir meðaltöl úr 40 leikjum (mörk, skot, xG, spjöld). gap.cjs lætur besta lið Íslands mæta liðum úr öðrum deildum. career.cjs tekur land, deild (0 = efsta) og fjölda daga. shop.mjs prófar búðarþjóninn.

## Greiðslur og stillingar

Búðin í leiknum er í prufuham og vistar gull í vafranum; engar raunverulegar greiðslur. Búðarþjónninn (worker/shop.mjs) framkvæmir líka bara hermd kaup. Verð í krónum er skráð á prufukvittun. Engin greiðsluþjónusta eða kortavinnsla er tengd. Kóðinn fær BUCKET frá hýsingarumhverfinu og þarf enga greiðslulykla eða lykilorð. .gitignore útilokar meðal annars .env og staðbundnar leynistillingar.
