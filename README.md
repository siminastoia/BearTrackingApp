# 🐻 Bear Tracking App

O aplicație React Native pentru urmărirea urșilor cu profiluri de utilizator, urmărirea locației și vizualizarea pe hartă.

## 📱 Caracteristici

### 🔐 Autentificare Utilizatori
- Autentificare email/parolă prin Supabase
- Gestionarea profilurilor utilizatorilor
- Sistem de roluri: `basic` și `authority`
- Cerere pentru statutul de autoritate

### 📍 Urmărirea Locației
- Urmărirea GPS cu expo-location
- Gestionarea permisiunilor pentru locație
- Vizualizare pe hartă cu react-native-maps
- Utilitare pentru calculul distanței și formatare

### 📊 Rapoarte Urși
- Crearea și gestionarea rapoartelor de observare urși
- Vizualizarea rapoartelor pe hartă
- Filtrarea după dată și tip
- Funcționalități speciale pentru autoritățile competente

### 🗄️ Baza de Date
- Integrare Supabase backend
- Profiluri utilizatori cu informații de urgență
- Row Level Security (RLS) pentru protecția datelor
- Schema optimizată pentru performanță

## 🛠️ Tehnologii

- **Framework**: React Native 0.79.5 cu Expo 53.0.20
- **Limbaj**: TypeScript ~5.8.3
- **Backend**: Supabase
- **Hărți**: react-native-maps 1.20.1
- **Locație**: expo-location ^18.1.6
- **Storage**: @react-native-async-storage/async-storage 2.1.2

## 🚀 Instalare și Rulare

### Cerințe
- Node.js 16+
- npm sau yarn
- Expo CLI
- iOS Simulator sau Android Emulator (pentru testare)

### Pași de instalare

1. **Clonează repository-ul**
```bash
git clone https://github.com/username/BearTrackingApp.git
cd BearTrackingApp
```

2. **Instalează dependențele**
```bash
# Instalează dependențele pentru wrapper-ul principal
npm install

# Instalează dependențele pentru aplicația principală
cd BearTrackingApp
npm install --legacy-peer-deps
```

3. **Configurează Supabase**
```bash
# Copiază fișierul de configurare
cp BearTrackingApp/lib/supabase.example.ts BearTrackingApp/lib/supabase.ts

# Editează fișierul cu credențialele tale Supabase
```

4. **Pornește aplicația**
```bash
# Din directorul principal
npm start

# Sau direct din BearTrackingApp/
cd BearTrackingApp
npx expo start
```

## 📱 Platforme Suportate

- **iOS**: 11.0+ cu permisiuni pentru locație
- **Android**: API Level 21+ (Android 5.0) cu permisiuni pentru locație
- **Web**: Compatibilitate Expo SDK 49+

## 🗂️ Structura Proiectului

```
BearTrackingApp/
├── screens/           # Ecranele aplicației
├── components/        # Componente UI reutilizabile
├── contexts/          # React contexts pentru gestionarea stării
├── services/          # Integrări API și servicii
├── database/          # Configurarea și scripturile bazei de date
├── utils/             # Funcții utilitare
├── types/             # Definițiile TypeScript
├── hooks/             # Custom React hooks
└── tests/             # Teste și utilitare de testare
```

## 🔧 Schema Bazei de Date

### Tabela `profiles`
```sql
create table public.profiles (
  id uuid primary key,
  full_name text not null,
  phone text not null,
  blood_type public.blood_type_enum not null,
  emergency_contact text,
  role public.user_role not null default 'basic',
  request_authority public.yes_no not null default 'Nu',
  push_token text,
  last_lat double precision,
  last_lng double precision,
  last_location_updated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
```

### Enum-uri
- `user_role`: `'basic'`, `'authority'`
- `yes_no`: `'Da'`, `'Nu'`
- `blood_type_enum`: `'A+'`, `'A-'`, `'B+'`, `'B-'`, `'AB+'`, `'AB-'`, `'O+'`, `'O-'`

## 🧪 Testare

### Testare manuală
```bash
cd BearTrackingApp/tests
# Rulează testele de locație
npx ts-node locationTest.ts
```

### Verificare TypeScript
```bash
cd BearTrackingApp
npx tsc --noEmit
```

## 🔐 Securitate

- **Row Level Security (RLS)** activat pe toate tabelele
- **Autentificare JWT** prin Supabase
- **Validare pe client și server**
- **Permisiuni bazate pe roluri**

## 🤝 Contribuții

1. Fork repository-ul
2. Creează o ramură pentru feature (`git checkout -b feature/AmazingFeature`)
3. Commit modificările (`git commit -m 'Add some AmazingFeature'`)
4. Push pe ramură (`git push origin feature/AmazingFeature`)
5. Deschide un Pull Request

## 📄 Licență

Acest proiect este licențiat sub MIT License - vezi fișierul [LICENSE](LICENSE) pentru detalii.

## 📞 Contact

Pentru întrebări sau suport, te rog să deschizi un issue pe GitHub.

---

**Dezvoltat cu ❤️ pentru protecția și monitorizarea urșilor**