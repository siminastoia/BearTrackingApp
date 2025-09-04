# Ghid pentru Raportarea Ursilor - Mod Online și Offline

## Prezentare Generală

Aplicația BearTracker oferă acum un sistem avansat de raportare a ursilor cu două moduri de trimitere:
- **Online**: Prin internet către serverul Supabase
- **Offline**: Prin SMS la numărul de urgență 0750413032

Sistemul detectează automat disponibilitatea conexiunii și oferă fallback automat pentru a asigura că rapoartele ajung întotdeauna la autoritățile competente.

## Funcționalități Principale

### 1. Detectare Automată a Conectivității
- Monitorizare în timp real a stării internetului
- Indicator vizual în aplicație (online/offline)
- Selecție automată a modului optim de trimitere

### 2. Mod Online (Preferat)
- Trimitere instantanee prin internet
- Stocare în baza de date Supabase
- Sincronizare în timp real cu alte utilizatori
- Validare completă a datelor

### 3. Mod Offline (Fallback)
- Trimitere prin SMS când nu există internet
- Mesaj formatat cu toate informațiile esențiale
- Link Google Maps pentru localizare rapidă
- Backup automat când serverul nu răspunde

### 4. Alertă de Urgență
- SMS simplificat pentru situații critice
- Trimitere rapidă cu informații minime
- Buton dedicat pentru urgențe extreme

## Componente Implementate

### Servicii

#### `SMSService`
```typescript
// Serviciu pentru trimiterea SMS-urilor
class SMSService {
  static async sendBearReportSMS(coordinates, reportData, userInfo)
  static async sendEmergencySMS(coordinates, userInfo)
  static async isSMSAvailable()
}
```

#### `HybridReportService`
```typescript
// Serviciu hibrid pentru gestionarea ambelor moduri
class HybridReportService {
  static async submitBearReport(userId, coordinates, userInfo, reportData, mode)
  static async sendEmergencyAlert(coordinates, userInfo)
  static async checkAvailability()
}
```

### Componente UI

#### `EnhancedBearReportForm`
- Formular îmbunătățit cu opțiuni online/offline
- Indicator stare conectivitate
- Switch pentru forțarea modului SMS
- Buton de alertă de urgență

#### `NetworkStatusIndicator`
- Indicator compact pentru starea rețelei
- Versiuni normale și compacte
- Actualizare în timp real

### Hooks și Utilități

#### `useNetworkStatus`
- Hook pentru monitorizarea conectivității
- Actualizare automată la schimbări
- Funcție de refresh manual

#### `NetworkUtils`
- Utilități pentru verificarea internetului
- Listener pentru schimbări de conectivitate

## Fluxul de Raportare

### 1. Mod Automat (Recomandat)
```
Utilizator apasă "Raportează urs"
    ↓
Verificare conectivitate
    ↓
Internet disponibil? 
    ├─ DA → Trimitere online
    │       ├─ Succes → Confirmare
    │       └─ Eșec → Fallback SMS
    └─ NU → Trimitere SMS directă
```

### 2. Mod Forțat Offline
```
Utilizator activează "Forțează SMS"
    ↓
Verificare disponibilitate SMS
    ↓
SMS disponibil?
    ├─ DA → Trimitere SMS
    └─ NU → Eroare
```

### 3. Alertă de Urgență
```
Utilizator apasă "Alertă urgență SMS"
    ↓
Confirmare utilizator
    ↓
Trimitere SMS simplificat
```

## Format Mesaj SMS

### Raport Complet
```
🐻 RAPORT URS - URGENȚĂ

📅 Data: 15.12.2024, 14:30
📍 Locația: 45.943161, 24.966760
🔗 Maps: https://maps.google.com/?q=45.943161,24.966760

👤 Raportant:
Nume: Ion Popescu
Telefon: 0721234567
Grupa sanguină: A+

🐻 Comportament observat:
Urs agresiv, se apropie de locuințe

⚠️ Mesaj trimis automat din aplicația BearTracker (fără internet)
```

### Alertă de Urgență
```
🚨 URGENȚĂ URS!
15/12 14:30 - Ion Popescu (0721234567)
Locația: 45.943161, 24.966760
Maps: https://maps.google.com/?q=45.943161,24.966760
BearTracker App
```

## Configurare și Dependințe

### Dependințe Necesare
```json
{
  "expo-sms": "^13.1.4",
  "@react-native-community/netinfo": "^11.4.1"
}
```

### Permisiuni
- **SMS**: Pentru trimiterea mesajelor offline
- **Internet**: Pentru verificarea conectivității
- **Locație**: Pentru coordonatele GPS

## Testare

### Testare Mod Online
1. Asigură-te că dispozitivul are internet
2. Deschide formularul de raportare
3. Verifică că indicatorul arată "Online"
4. Trimite un raport și verifică în baza de date

### Testare Mod Offline
1. Dezactivează internetul pe dispozitiv
2. Deschide formularul de raportare
3. Verifică că indicatorul arată "Offline"
4. Activează "Forțează SMS" și trimite raport
5. Verifică că SMS-ul a fost trimis

### Testare Fallback Automat
1. Activează internetul
2. Blochează accesul aplicației la server (firewall)
3. Trimite raport în mod automat
4. Verifică că se face fallback la SMS

## Securitate și Confidențialitate

### Protecția Datelor
- Informațiile personale sunt trimise doar când este necesar
- SMS-urile conțin doar datele esențiale pentru intervenție
- Numerele de telefon sunt validate înainte de trimitere

### Validări
- Verificare disponibilitate SMS înainte de trimitere
- Validare coordonate GPS
- Limitare lungime mesaj SMS
- Verificare permisiuni utilizator

## Depanare

### Probleme Comune

#### SMS-ul nu se trimite
- Verifică permisiunile aplicației pentru SMS
- Asigură-te că dispozitivul suportă SMS
- Verifică că ai credit/abonament pentru SMS

#### Detectarea conectivității nu funcționează
- Verifică permisiunile pentru acces la starea rețelei
- Restartează aplicația
- Verifică setările de rețea ale dispozitivului

#### Fallback-ul nu funcționează
- Verifică că ambele servicii sunt configurate corect
- Testează fiecare mod individual
- Verifică log-urile pentru erori

### Log-uri Utile
```javascript
// Activează log-urile detaliate
console.log('Network status:', await NetworkUtils.hasInternetConnection());
console.log('SMS available:', await SMSService.isSMSAvailable());
```

## Dezvoltare Viitoare

### Îmbunătățiri Planificate
- [ ] Stocare locală a rapoartelor offline pentru sincronizare ulterioară
- [ ] Compresie imagini pentru trimitere prin SMS
- [ ] Notificări push pentru confirmarea primirii rapoartelor
- [ ] Integrare cu alte servicii de urgență (112, Jandarmerie)
- [ ] Suport pentru trimitere prin WhatsApp/Telegram

### Optimizări
- [ ] Reducerea dimensiunii mesajelor SMS
- [ ] Cache pentru starea rețelei
- [ ] Retry logic pentru trimiteri eșuate
- [ ] Batch processing pentru multiple rapoarte

## Contact și Suport

Pentru probleme tehnice sau întrebări despre implementare:
- Verifică documentația tehnică în `/docs`
- Consultă log-urile aplicației
- Testează pe dispozitive reale pentru funcționalitatea SMS

---

*Ultima actualizare: Decembrie 2024*