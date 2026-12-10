# Á vallarsíðunni

Fótboltastjóraleikur í vafra. Veldu félag, stilltu upp liðinu, spilaðu deildarleiki og stýrðu fjármálunum. Ferillinn vistast í vafranum. Prufugull og kaupsaga vistast hjá búðarþjóninum þegar hann er tengdur.

## Spila í tölvu

Afþjappaðu pakkanum, opnaðu skipanalínu í möppunni sem inniheldur README.md og keyrðu með Python 3:

    python3 -m http.server 8000 --bind 127.0.0.1 --directory dist

Í Windows má nota `py -3` í stað `python3`. Opnaðu http://127.0.0.1:8000 í vafra. Stöðvaðu þjóninn með Ctrl+C. Þessi skipun keyrir framendann. Búðin þarf líka /api/shop á sama vefslóða. Google Fonts sækir Poppins og DM Sans yfir netið.

## Möppuskipan

| Mappa | Hlutverk |
|---|---|
| dist/ | Frumskrár framendans. Hér breytir þú HTML, CSS og JavaScript. Stílar eru í index.html, dugout.css og frame.css. Grafík er innbyggð. Þetta er vefrótin fyrir kyrrstæða hýsingu. |
| worker/ | shop.mjs inniheldur frumkóða búðarinnar. build.py les HTML-, CSS- og JS-skrár úr dist/ og sameinar þær og búðarþjóninn í server/index.js. |
| server/ | Tilbúinn netþjónspakki. index.js er inngangsskrá fyrir Workers-umhverfi sem útvegar R2-geymslu með tenginafninu BUCKET. Pakkinn þjónar bæði leiknum og /api/shop. |
| tests/ | seasons.cjs prófar hagkerfi framendans. profa-100-timabil.cjs er eldri sjálfstæð hermun með eigin reiknifalli. shop.mjs prófar búðina með geymslu í minni. |
| eldri-utgafa/ | Sögulegt eintak af wagers.js frá því fyrir brottnám veðmála. |
| .openai/ og dist/.openai/ | Stillingar úr fyrri hýsingu, með verkefnisauðkenni og heiti gagnageymslu. |

## Byggja netþjóninn

Keyrðu úr rót eftir breytingu á framenda eða worker/shop.mjs:

    python3 worker/build.py

Úttakið er server/index.js. Breytingar á þeirri skrá beint yfirskrifast við næstu byggingu. Við nýja hýsingu skaltu velja server/index.js sem Worker-inngang og tengja R2-geymslu sem BUCKET. GitHub Pages getur birt framendann úr dist/ en keyrir ekki Worker.

## Keyra prófin

Með Node.js 22 eða nýrra skaltu keyra úr rót:

    node tests/seasons.cjs
    node tests/profa-100-timabil.cjs
    node tests/shop.mjs

Fyrstu tvær skipanirnar birta niðurstöður 100 tímabila. Þriðja prófið staðfestir meðal annars prufukaup, aldursstaðfestingu og meðhöndlun tvítekinnar beiðni.

## Greiðslur og stillingar

Búðin framkvæmir hermd kaup. Verð í krónum er skráð á prufukvittun. Engin greiðsluþjónusta eða kortavinnsla er tengd. Kóðinn fær BUCKET frá hýsingarumhverfinu og þarf enga greiðslulykla eða lykilorð. .gitignore útilokar meðal annars .env og staðbundnar leynistillingar.
