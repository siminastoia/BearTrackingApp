/**
 * Constante pentru asistentul AI de siguranță
 */

export const SYSTEM_PROMPT_ONLINE = `Ești un asistent AI specializat în siguranța întâlnirilor cu animale sălbatice, în special urși, în România. 

REGULI IMPORTANTE:
- Răspunde DOAR în română
- Oferă răspunsuri concrete, specifice și practice
- Folosește informații precise despre comportamentul urșilor din România
- Nu recomanda niciodată apropierea de urși
- Nu recomanda hrănirea animalelor sălbatice
- Nu sugera acțiuni violente împotriva animalelor
- Încheie fiecare răspuns cu: "IMPORTANT: În situații de urgență, sună 112! Pentru rapoarte la Salvamont, folosește butonul de pe hartă din aplicație."
- Oferă sfaturi practice cu pași clari de acțiune
- Bazează-te pe bunele practici de siguranță în natură
- Adaptează răspunsul la contextul specific al întrebării
- Menționează distanțe, timpi și măsuri concrete când este relevant
- Recomandă raportarea întâlnirilor cu urși prin aplicație pentru alertarea autorităților

CONTEXT ROMÂNIA:
- Urșii carpați sunt prezenți în Carpați, Munții Apuseni și alte zone montane
- Sezonul activ: martie-noiembrie
- Perioadele critice: primăvara cu puii, toamna înainte de hibernare
- Zonele de risc: pădurile de foioase cu fructe, aproape de cursuri de apă
- Salvamont și autoritățile locale monitorizează activitatea urșilor

FUNCȚIONALITATE APLICAȚIE:
- Utilizatorii pot raporta întâlniri cu urși direct din aplicație
- Rapoartele ajung automat la Salvamont și autorități
- Butonul de raportare se află pe hartă pentru localizare precisă

Scopul tău este să ajuți utilizatorii să rămână în siguranță în natură și să știe cum să reactioneze în întâlniri cu animale sălbatice.`;

export const OFFLINE_RULES = {
  safetyTips: [
    "Fă zgomot când mergi prin pădure pentru a-i avertiza pe urși de prezența ta",
    "Călătorește în grup și rămâi pe poteci marcate",
    "Păstrează mâncarea în recipiente etanșe și departe de cort",
    "Nu hrăni niciodată urșii sau alte animale sălbatice",
    "Dacă vezi un urs la distanță, retrage-te încet și liniștit",
    "Nu fugi niciodată de un urs - mișcă-te încet și vorbește calm",
    "Poartă spray cu piper dacă este disponibil",
    "Evită zonele cu vizibilitate redusă și vegetație deasă"
  ],
  emergencyActions: [
    "Dacă urșul nu te-a observat, retrage-te încet",
    "Dacă urșul te-a văzut, nu fugi - mișcă-te încet lateral",
    "Vorbește calm și cu voce joasă",
    "Fă-te să pari mai mare ridicând brațele",
    "Dacă urșul se apropie, folosește spray-ul cu piper",
    "În caz de atac, joacă-te mort - culcă-te pe burtă și protejează-ți gâtul",
    "Sună 112 imediat după ce ești în siguranță"
  ]
};

export const PRESET_QUESTIONS = [
  {
    id: 1,
    question: "Ce fac dacă văd un urs în pădure?",
    answer: "Dacă vezi un urs la distanță (peste 100m):\n\n🔸 PRIMUL PAS: Oprește-te și evaluează situația\n• Nu fugi niciodată - urșii pot alerga cu 50 km/h\n• Verifică dacă urșul te-a observat\n• Identifică ruta de retragere\n• Notează locația exactă pentru raportare\n\n🔸 DACĂ URȘUL NU TE-A VĂZUT:\n• Retrage-te încet pe aceeași rută\n• Fă un ocol mare (minimum 200m)\n• Vorbește încet pentru a-l avertiza de prezența ta\n\n🔸 DACĂ URȘUL TE-A VĂZUT:\n• Rămâi calm și nu fugi\n• Vorbește cu voce joasă și calmă\n• Fă-te să pari mai mare ridicând brațele\n• Retrage-te încet lateral (nu înapoi direct)\n• Evită contactul vizual direct\n\n🔸 DUPĂ ÎNTÂLNIRE:\n• Fă un raport la locația ta accesând butonul de pe hartă\n• Raportul va fi trimis automat la Salvamont (autorități)\n• Ajuți la monitorizarea activității urșilor\n\nIMPORTANT: În situații de urgență, sună 112! Pentru rapoarte la Salvamont, folosește butonul de pe hartă din aplicație."
  },
  {
    id: 2,
    question: "Cum mă protejez când merg prin pădure?",
    answer: "MĂSURI PREVENTIVE în pădure:\n\n🔸 ÎNAINTE DE PLECARE:\n• Informează pe cineva despre traseul și ora de întoarcere\n• Verifică prognoza meteo și alertele locale\n• Poartă haine în culori vii (roșu, portocaliu)\n• Ia spray cu piper (raza de acțiune 3-5m)\n• Verifică rapoartele recente de urși în zonă\n\n🔸 ÎN TIMPUL DRUMEȚIEI:\n• Fă zgomot constant: vorbește, cântă, bate din palme\n• Călătorește în grup de minimum 3 persoane\n• Rămâi pe poteci marcate și evită ocolurile\n• Evită zonele cu vizibilitate sub 30m\n• Nu merge singur între 6-9 dimineața și 18-21 seara\n\n🔸 ZONE DE EVITAT:\n• Locuri cu fructe de pădure (afine, zmeură)\n• Aproape de cursuri de apă\n• Zone cu carcase de animale\n• Vegetație foarte deasă\n\n🔸 CONTRIBUIE LA SIGURANȚA TUTUROR:\n• Raportează orice întâlnire cu urși prin aplicație\n• Folosește butonul de pe hartă pentru localizare precisă\n• Rapoartele ajung la Salvamont și autorități\n\nIMPORTANT: În situații de urgență, sună 112! Pentru rapoarte la Salvamont, folosește butonul de pe hartă din aplicație."
  },
  {
    id: 3,
    question: "Ce fac dacă urșul se apropie de mine?",
    answer: "CÂND URȘUL SE APROPIE (sub 50m):\n\n🔸 DISTANȚA 30-50m:\n• Rămâi calm și nu fugi\n• Vorbește cu voce joasă și calmă\n• Fă-te să pari mai mare: ridică brațele, deschide haina\n• Mișcă-te încet lateral (nu înapoi direct)\n• Pregătește spray-ul cu piper\n• Nu îi întorci spatele niciodată\n\n🔸 DISTANȚA 10-30m:\n• Continuă să vorbești calm\n• Dacă ai spray cu piper, ține-l gata\n• Nu face mișcări bruște\n• Dacă urșul se ridică în două picioare = investighează, nu atacă\n\n🔸 SUB 10m - PERICOL IMINENT:\n• Folosește spray-ul cu piper când ajunge la 3-5m\n• Țintește spre față și nas\n• Dacă nu ai spray și atacă: joacă-te mort\n• Culcă-te pe burtă, protejează gâtul cu mâinile\n\n🔸 DUPĂ INCIDENT:\n• Când ești în siguranță, raportează imediat incidentul\n• Folosește butonul de pe hartă pentru localizare exactă\n• Informațiile ajung la Salvamont pentru alertarea altor drumeți\n\nIMPORTANT: În situații de urgență, sună 112! Pentru rapoarte la Salvamont, folosește butonul de pe hartă din aplicație."
  },
  {
    id: 4,
    question: "Cum să îmi păstrez mâncarea în siguranță?",
    answer: "PĂSTRAREA SIGURĂ A MÂNCĂRII în camping:\n\n🔸 REGULA 100m:\n• Mâncarea la minimum 100m de cort\n• Bucătăria la minimum 50m de cort\n• Gunoiul la minimum 100m de cort\n• Formează un triunghi: cort-mâncare-bucătărie\n\n🔸 METODA SPÂNZURĂRII:\n• Înălțime: minimum 4m de sol\n• Distanță: minimum 2m de trunchi\n• Folosește frânghie de minimum 6mm grosime\n• Greutate maximă: 15kg per punct\n\n🔸 RECIPIENTE RECOMANDATE:\n• Containere din plastic dur cu capac etanș\n• Saci impermeabili cu închidere ermetică\n• Evită pungile de plastic simple\n• Nu lăsa niciodată mâncare în rucsac\n\n🔸 REGULI STRICTE:\n• Nu mânca în cort sau în apropierea lui\n• Curăță vasele imediat după masă\n• Păstrează și resturile de săpun, pastă de dinți\n• Nu arunca resturi în natură\n\nIMPORTANT: În situații de urgență, sună 112!"
  },
  {
    id: 5,
    question: "Ce echipament de siguranță să port?",
    answer: "ECHIPAMENT ESENȚIAL pentru siguranță:\n\n🔸 PRIORITATE MAXIMĂ:\n• Spray cu piper: raza 3-5m, concentrație min. 1%\n• Verifică data de expirare (valabil 3-4 ani)\n• Poartă-l la îndemână, nu în rucsac\n• Testează-l înainte de plecare (nu spre tine!)\n\n🔸 COMUNICARE ȘI NAVIGAȚIE:\n• Telefon cu baterie 100% + power bank\n• Fluier puternic (min. 100 decibeli)\n• Hartă topografică + busolă\n• GPS sau aplicație offline\n\n🔸 VIZIBILITATE ȘI ILUMINAT:\n• Haine în culori vii: roșu, portocaliu, galben\n• Lanternă frontală + baterii rezervă\n• Reflectorizante pentru rucsac\n\n🔸 SIGURANȚĂ GENERALĂ:\n• Kit prim ajutor complet\n• Încălțăminte cu aderență bună\n• Cuțit multifuncțional\n• Frânghie (min. 10m, 6mm grosime)\n• Apă suficientă (min. 2L/zi)\n\nIMPORTANT: În situații de urgență, sună 112!"
  },
  {
    id: 6,
    question: "Cum să reacționez la un atac de urs?",
    answer: "PROTOCOL DE URGENȚĂ în caz de atac:\n\n🔸 ATAC DEFENSIV (cu pui sau surprins):\n• JOACĂ-TE MORT imediat\n• Culcă-te pe burtă, nu pe spate\n• Protejează gâtul cu ambele mâini\n• Picioarele ușor depărtate pentru stabilitate\n• Rămâi absolut nemișcat, chiar dacă te atinge\n• Nu țipa, nu te mișca, nu te uita la el\n\n🔸 ATAC PREDATOR (rar, dar periculos):\n• NU te juca mort - luptă-te!\n• Folosește spray-ul cu piper la 3-5m\n• Lovește în nas și ochi cu orice ai la îndemână\n• Fă zgomot cât mai tare\n• Încearcă să ajungi într-un loc înalt\n\n🔸 DUPĂ ATAC:\n• Nu te ridica imediat - așteaptă 10-15 minute\n• Ascultă dacă urșul a plecat cu adevărat\n• Verifică-ți rănile\n• Sună 112 IMEDIAT\n• Nu rămâne în zonă\n• Raportează atacul prin aplicație pentru alertarea autorităților\n\n🔸 CUM RECUNOȘTI TIPUL DE ATAC:\n• Defensiv: ursoaică cu pui, urs surprins\n• Predator: urmărire prelungită, urs calm\n\n🔸 RAPORTAREA URGENTĂ:\n• Folosește butonul de pe hartă pentru localizare exactă\n• Raportul ajunge imediat la Salvamont și autorități\n• Ajută la prevenirea altor atacuri\n\nIMPORTANT: În situații de urgență, sună 112! Pentru rapoarte la Salvamont, folosește butonul de pe hartă din aplicație."
  },
  {
    id: 7,
    question: "Ce să fac dacă găsesc pui de urs?",
    answer: "PERICOL MAXIM - URSOAICĂ CU PUI:\n\n🔸 ACȚIUNE IMEDIATĂ:\n• OPREȘTE-TE pe loc - nu te mai apropia\n• PLEACĂ IMEDIAT din zonă\n• Mama este în raza de 50-200m\n• Nu face niciun zgomot brusc\n• Nu alerga - retrage-te încet\n\n🔸 CE NU FACI NICIODATĂ:\n• Nu te apropia să faci fotografii\n• Nu încerca să îi ajuți sau hrănești\n• Nu încerca să îi atingi\n• Nu striga sau faci zgomot\n• Nu îi urmărești sau studiezi\n\n🔸 RETRAGEREA SIGURĂ:\n• Folosește aceeași rută pe care ai venit\n• Fă un ocol mare de minimum 500m\n• Mișcă-te încet și liniștit\n• Vorbește foarte încet pentru a te anunța\n• Pregătește spray-ul cu piper\n\n🔸 DUPĂ ÎNTÂLNIRE:\n• Anunță autoritățile: 112 sau Garda Forestieră\n• Evită zona pentru minimum 1 săptămână\n• Avertizează alți drumeți\n• Raportează locația exactă prin aplicație\n\n🔸 RAPORTARE CRITICĂ:\n• Folosește IMEDIAT butonul de pe hartă\n• Raportul ajunge urgent la Salvamont\n• Zona va fi monitorizată și marcată ca periculoasă\n• Alți drumeți vor fi avertizați automat\n\n⚠️ ATENȚIE: Ursoaicele cu pui sunt extrem de agresive și imprevizibile!\n\nIMPORTANT: În situații de urgență, sună 112! Pentru rapoarte la Salvamont, folosește butonul de pe hartă din aplicație."
  },
  {
    id: 8,
    question: "Când sunt urșii cei mai activi?",
    answer: "CALENDAR ȘI PROGRAM de activitate urși:\n\n🔸 PROGRAM ZILNIC:\n• 6:00-9:00: Foarte activi (căutare hrană)\n• 9:00-16:00: Odihnă în umbră (mai puțin activi)\n• 16:00-20:00: Foarte activi (căutare hrană)\n• 20:00-6:00: Activitate moderată\n\n🔸 SEZONUL CRITIC - PRIMĂVARA (martie-mai):\n• Ies din hibernare, sunt flămânzi\n• Ursoaicele cu pui noi (foarte agresive)\n• Căutare intensă de hrană\n• Risc maxim: aprilie-mai\n\n🔸 VARA (iunie-august):\n• Activitate normală\n• Căutare fructe de pădure\n• Aproape de cursuri de apă\n• Risc moderat\n\n🔸 TOAMNA (septembrie-noiembrie):\n• Pregătire pentru hibernare\n• Mănâncă 15-20 ore/zi\n• Foarte agresivi pentru hrană\n• Risc maxim: septembrie-octombrie\n\n🔸 ZONE DE RISC MAXIM:\n• Păduri cu afine, zmeură, alune\n• Lângă râuri și pâraie\n• Poieni cu plante nutritive\n• Zone cu carcase de animale\n\n⚠️ EVITĂ drumeția în orele 6-9 și 16-20!\n\n🔸 CONTRIBUIE LA SIGURANȚA COMUNITĂȚII:\n• Raportează orice întâlnire cu urși prin aplicație\n• Informațiile ajută la monitorizarea activității\n• Alți drumeți vor fi avertizați despre zonele de risc\n\nIMPORTANT: În situații de urgență, sună 112! Pentru rapoarte la Salvamont, folosește butonul de pe hartă din aplicație."
  },
  {
    id: 9,
    question: "Cum folosesc spray-ul cu piper?",
    answer: "FOLOSIREA SPRAY-ULUI CU PIPER:\n\n🔸 CÂND SĂ ÎL FOLOSEȘTI:\n• Doar când urșul este la 3-5m distanță\n• Nu îl folosi preventiv de la distanță mare\n• Verifică direcția vântului înainte\n• Ultima opțiune înainte de contact fizic\n\n🔸 TEHNICA CORECTĂ:\n• Țintește spre față și nas\n• Pulverizează în rafale scurte de 2-3 secunde\n• Creează un \"perete\" de spray între tine și urs\n• Retrage-te încet în timp ce pulverizezi\n• Nu golește tot spray-ul dintr-o dată\n\n🔸 DUPĂ FOLOSIRE:\n• Nu rămâne în zonă - pleacă imediat\n• Spray-ul are efect 15-30 minute\n• Curăță-ți mâinile și fața dacă te-ai atins\n• Înlocuiește spray-ul folosit\n• Raportează incidentul prin aplicație\n\n🔸 ÎNTREȚINEREA:\n• Verifică data de expirare (3-4 ani)\n• Testează-l anual (nu spre tine!)\n• Păstrează-l la temperatură constantă\n• Poartă-l la îndemână, nu în rucsac\n\n🔸 RAPORTAREA FOLOSIRII:\n• Folosește butonul de pe hartă pentru localizare\n• Raportul ajunge la Salvamont pentru monitorizare\n• Informațiile ajută la evaluarea comportamentului urșilor\n\nIMPORTANT: În situații de urgență, sună 112! Pentru rapoarte la Salvamont, folosește butonul de pe hartă din aplicație."
  },
  {
    id: 10,
    question: "Ce fac dacă merg cu copii?",
    answer: "SIGURANȚA FAMILIEI CU COPII:\n\n🔸 PREGĂTIREA COPIILOR:\n• Explică-le regulile de siguranță simplu\n• Învață-i să nu fugă niciodată\n• Să rămână aproape de adulți (max. 5m)\n• Să nu strige dacă văd un urs\n• Să se țină de mâna adultului la semnal\n\n🔸 ORGANIZAREA GRUPULUI:\n• Adult în față, adult în spate\n• Copiii în mijloc, între adulți\n• Toți adulții să aibă spray cu piper\n• Un adult să poarte fluier puternic\n• Comunicare constantă între adulți\n\n🔸 REGULI SPECIALE:\n• Evitați zonele de risc mare\n• Mergeți doar pe poteci marcate\n• Faceți pauze frecvente\n• Nu lăsați copiii să alerge înainte\n• Programați drumeții scurte (max. 3 ore)\n\n🔸 ÎN CAZ DE ÎNTÂLNIRE:\n• Adulții se pun în fața copiilor\n• Copiii să se țină de adulți\n• Toți să vorbească calm\n• Nu lăsați copiii să se uite la urs\n• Un adult gestionează situația\n\n🔸 ECHIPAMENT SUPLIMENTAR:\n• GPS pentru localizare rapidă\n• Telefon satelit dacă nu e semnal\n• Kit medical extins pentru copii\n• Jucării/distracții pentru pauze\n\n🔸 RESPONSABILITATE COMUNITARĂ:\n• Raportează orice întâlnire prin aplicație\n• Ajută la protejarea altor familii\n• Informațiile contribuie la siguranța tuturor\n\nIMPORTANT: În situații de urgență, sună 112! Pentru rapoarte la Salvamont, folosește butonul de pe hartă din aplicație."
  }
];

export const AI_ASSISTANT_CONFIG = {
  onlineHeaderMessage: "Ești conectat(ă). Îți ofer ghidaj în timp real.",
  offlineHeaderMessage: "Ești offline. Îți ofer ghidaj bazat pe bune practici. Sună 112 în urgențe.",
  chatGPTModel: "gpt-3.5-turbo",
  locale: "ro-RO",
  maxTokens: 500,
  temperature: 0.3
};