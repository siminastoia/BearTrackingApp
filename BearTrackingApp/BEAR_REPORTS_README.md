# Sistemul de Raportare a Urșilor - Implementare

## Prezentare generală

Sistemul de raportare a urșilor permite utilizatorilor să raporteze observări de urși cu informații complete despre locație, utilizator și comportamentul observat. Toate datele sunt stocate securizat în Supabase cu Row Level Security (RLS).

## Structura raportului

Conform cerințelor, fiecare raport conține:

### 1. **Locație: Coordonate GPS**
- **Latitudine și longitudine** - obținute automat din GPS
- **Precizie** - informații despre acuratețea locației
- **Adresă** - obținută prin geocoding reverse (opțional)

### 2. **Nume utilizator (din profil)**
- Extras automat din profilul utilizatorului autentificat
- Stocat în raport pentru referință rapidă

### 3. **Număr de telefon (din profil)**
- Extras automat din profilul utilizatorului
- Folosit pentru contact în caz de urgență

### 4. **Grupă sanguină (opțional)**
- Extras din profilul utilizatorului dacă este disponibil
- Informație medicală importantă pentru situații de urgență

### 5. **Comportament observat (opțional/manual)**
- Selectabil din listă predefinită:
  - Calm și pașnic
  - Caută hrană
  - Cu pui
  - Agresiv
  - Speriat/Fugărit
  - Rănit
  - Mort
  - Altul (cu descriere personalizată)

### 6. **Timpul raportării (automat)**
- Timestamp automat la momentul trimiterii raportului
- Stocat în format ISO 8601 cu timezone

## Implementarea tehnică

### Arhitectura sistemului

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   MapScreen     │    │  BearReportForm  │    │  ReportsScreen  │
│                 │    │                  │    │                 │
│ - Buton raport  │───▶│ - Formular      │    │ - Lista rapoarte│
│ - Încarcă       │    │ - Validare      │    │ - Filtrare      │
│   rapoarte      │    │ - Trimitere     │    │ - Ștergere      │
└─────────────────┘    └──────────────────┘    └─────────────────┘
         │                        │                        │
         └────────────────────────┼────────────────────────┘
                                  │
                    ┌─────────────▼──────────────┐
                    │     ReportContext          │
                    │                            │
                    │ - createBearReport()       │
                    │ - getUserReports()         │
                    │ - getAllReports()          │
                    │ - getNearbyReports()       │
                    │ - updateBearReport()       │
                    │ - deleteBearReport()       │
                    └─────────────┬──────────────┘
                                  │
                    ┌─────────────▼──────────────┐
                    │     ReportService          │
                    │                            │
                    │ - API calls către Supabase │
                    │ - Validare date            │
                    │ - Gestionare erori         │
                    └─────────────┬──────────────┘
                                  │
                    ┌─────────────▼──────────────┐
                    │      Supabase              │
                    │                            │
                    │ - Tabela bear_reports      │
                    │ - Row Level Security       │
                    │ - Politici de acces        │
                    └────────────────────────────┘
```

### Baza de date

**Tabela `bear_reports`:**
```sql
CREATE TABLE bear_reports (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  user_name TEXT NOT NULL,
  phone_number TEXT NOT NULL,
  blood_type TEXT,
  observed_behavior TEXT,
  report_time TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**Politici RLS:**
- Utilizatorii pot vedea/edita/șterge doar propriile rapoarte
- Adminii pot vedea toate rapoartele
- Super adminii pot șterge orice raport

### Fluxul de raportare

1. **Inițiere raport:**
   - Utilizatorul apasă butonul "🐻 Raportează urs" din MapScreen
   - Se verifică disponibilitatea locației GPS
   - Se deschide formularul BearReportForm

2. **Completare formular:**
   - Locația și timpul sunt completate automat
   - Informațiile utilizatorului sunt extrase din profil
   - Utilizatorul poate selecta comportamentul observat (opțional)

3. **Validare și trimitere:**
   - Se validează că utilizatorul are profil complet
   - Se creează obiectul raport cu toate datele
   - Se trimite către Supabase prin ReportService

4. **Confirmare:**
   - Utilizatorul primește confirmare de succes
   - Raportul apare în lista personală de rapoarte
   - Adminii pot vedea raportul în lista globală

### Funcționalități suplimentare

**Încărcare rapoarte din apropiere:**
- Butonul "Încarcă rapoarte" din MapScreen
- Caută rapoarte într-o rază de 10km
- Afișează markeri roșii pe hartă pentru fiecare raport
- Informații detaliate la apăsarea markerului

**Gestionare rapoarte:**
- Ecranul ReportsScreen cu două tab-uri:
  - "Rapoartele mele" - rapoartele utilizatorului curent
  - "Toate rapoartele" - pentru admini, toate rapoartele din sistem
- Funcționalitate de ștergere pentru propriile rapoarte
- Refresh pentru actualizare

## Cum să folosești sistemul

### Pentru utilizatori normali:

1. **Raportare urs:**
   - Deschide aplicația și navighează la "Deschide harta"
   - Asigură-te că GPS-ul este activat și locația este disponibilă
   - Apasă butonul "🐻 Raportează urs"
   - Completează comportamentul observat (opțional)
   - Apasă "Trimite raportul"

2. **Vizualizare rapoarte proprii:**
   - Din ecranul principal, apasă "Rapoarte urși"
   - Vezi toate rapoartele tale în tab-ul "Rapoartele mele"
   - Poți șterge rapoartele dacă este necesar

3. **Vizualizare rapoarte din apropiere:**
   - În MapScreen, apasă "Încarcă rapoarte"
   - Vei vedea markeri roșii pentru rapoartele din raza de 10km
   - Apasă pe markeri pentru detalii

### Pentru administratori:

1. **Vizualizare toate rapoartele:**
   - Accesează "Rapoarte urși" din ecranul principal
   - Folosește tab-ul "Toate rapoartele"
   - Vezi informații complete despre fiecare raport

2. **Informații disponibile:**
   - Numele și telefonul utilizatorului care a raportat
   - Grupa sanguină (dacă este disponibilă)
   - Locația exactă cu coordonate
   - Comportamentul observat
   - Data și ora raportării

## Securitate și permisiuni

- **Row Level Security (RLS)** activat pe tabela bear_reports
- Utilizatorii pot accesa doar propriile rapoarte
- Adminii au acces la toate rapoartele pentru monitorizare
- Super adminii pot șterge orice raport
- Toate operațiunile sunt loggate pentru audit

## Instalare și configurare

### 1. Rulează scriptul SQL pentru baza de date:
```bash
# Conectează-te la Supabase și rulează:
# BearTrackingApp/database/bear_reports.sql
```

### 2. Verifică că toate dependențele sunt instalate:
```bash
cd BearTrackingApp
npm install --legacy-peer-deps
```

### 3. Pornește aplicația:
```bash
expo start
```

## Testare

Pentru a testa sistemul:

1. **Creează un cont și completează profilul**
2. **Testează raportarea:**
   - Navighează la hartă
   - Apasă "🐻 Raportează urs"
   - Completează formularul și trimite
3. **Verifică raportul:**
   - Mergi la "Rapoarte urși"
   - Verifică că raportul apare în lista ta
4. **Testează încărcarea rapoartelor:**
   - Înapoi la hartă, apasă "Încarcă rapoarte"
   - Verifică că apar markeri roșii

## Troubleshooting

**Probleme comune:**

1. **"Nu s-a putut obține locația":**
   - Verifică că GPS-ul este activat
   - Acordă permisiuni de locație aplicației
   - Încearcă să reîmprospătezi locația

2. **"Profilul nu este disponibil":**
   - Completează profilul din ecranul principal
   - Asigură-te că ai nume, telefon și grupă sanguină

3. **"Nu aveți permisiunea să accesați toate rapoartele":**
   - Această funcție este doar pentru administratori
   - Contactează un administrator pentru acces

4. **Raportul nu se trimite:**
   - Verifică conexiunea la internet
   - Asigură-te că toate câmpurile obligatorii sunt completate
   - Încearcă din nou după câteva secunde