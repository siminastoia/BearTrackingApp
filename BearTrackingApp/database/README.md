# Configurarea bazei de date Supabase

## Pași pentru configurarea bazei de date

### 1. Accesează Supabase Dashboard
- Mergi la [https://supabase.com/dashboard](https://supabase.com/dashboard)
- Selectează proiectul tău

### 2. Execută scriptul SQL
- Mergi la secțiunea "SQL Editor" din dashboard
- Copiază și execută conținutul din `setup.sql`
- Acest script va crea:
  - Tipul enum `blood_type_enum` pentru grupele sanguine
  - Tabela `profiles` cu toate coloanele necesare
  - Politicile RLS pentru securitate
  - Trigger-ul pentru actualizarea automată a `updated_at`

### 3. Verifică configurarea
După executarea scriptului, verifică că:
- Tabela `profiles` a fost creată cu succes
- Politicile RLS sunt active
- Trigger-ul funcționează corect

### 4. Testează funcționalitatea
- Încearcă să creezi un profil nou prin aplicație
- Verifică că datele se salvează corect în baza de date
- Testează editarea profilului

## Structura tabelei profiles

| Coloană | Tip | Descriere |
|---------|-----|-----------|
| id | UUID | ID-ul utilizatorului (referință la auth.users.id) |
| full_name | TEXT | Numele complet al utilizatorului |
| phone | TEXT | Numărul de telefon |
| blood_type | blood_type_enum | Grupa sanguină (A+, A-, B+, B-, AB+, AB-, O+, O-) |
| emergency_contact | TEXT | Persoana de contact în caz de urgență |
| created_at | TIMESTAMP | Data și ora creării |
| updated_at | TIMESTAMP | Data și ora ultimei actualizări |

## Politici de securitate (RLS)

- **SELECT**: Utilizatorii pot citi doar propriul profil
- **INSERT**: Utilizatorii pot crea doar propriul profil
- **UPDATE**: Utilizatorii pot actualiza doar propriul profil
- **DELETE**: Utilizatorii pot șterge doar propriul profil

## Notă importantă

Asigură-te că Row Level Security (RLS) este activat pentru a preveni accesul neautorizat la datele altor utilizatori.