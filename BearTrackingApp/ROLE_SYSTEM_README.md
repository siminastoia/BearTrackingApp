# Sistem de Roluri - Bear Tracking App

## Prezentare generală

Aplicația Bear Tracking App implementează acum un sistem complet de roluri cu trei niveluri de acces:

- **User** (Utilizator) - Rol implicit pentru toți utilizatorii noi
- **Admin** (Administrator) - Poate vizualiza toți utilizatorii și are acces la funcții administrative
- **SuperAdmin** (Super Administrator) - Are acces complet, inclusiv gestionarea rolurilor

## Implementare

### 1. Tipuri și Interfețe (`types/profile.ts`)

```typescript
export type UserRole = 'user' | 'admin' | 'superadmin';

export interface Profile {
  // ... alte câmpuri
  role: UserRole;
}
```

### 2. Servicii (`services/profileService.ts`)

Serviciul ProfileService a fost extins cu următoarele metode:

- `getUserRole(userId)` - Obține rolul unui utilizator
- `updateUserRole(targetUserId, newRole, currentUserId)` - Actualizează rolul (doar pentru superadmin)
- `hasRoleOrHigher(userId, requiredRole)` - Verifică ierarhia rolurilor
- `getAllUsersWithRoles(currentUserId)` - Obține toți utilizatorii cu rolurile lor

### 3. Context (`contexts/ProfileContext.tsx`)

ProfileContext a fost actualizat pentru a include:

- Starea `userRole` 
- Funcții pentru gestionarea rolurilor
- Verificări de permisiuni

### 4. Hook-uri (`hooks/useRoleAccess.ts`)

Hook personalizat pentru verificarea accesului bazat pe roluri:

```typescript
const { userRole, canManageUsers, hasRoleOrHigher } = useRoleAccess();
```

### 5. Componente de Protecție (`components/RoleGuard.tsx`)

Componente pentru afișarea condițională a conținutului:

```typescript
<SuperAdminOnly>
  <Button title="Gestionează utilizatori" />
</SuperAdminOnly>

<RoleGuard requiredRoleOrHigher="admin">
  <AdminPanel />
</RoleGuard>
```

### 6. Ecran de Gestionare (`screens/UserManagementScreen.tsx`)

Ecran dedicat pentru superadmin pentru gestionarea utilizatorilor și rolurilor.

## Baza de Date

### Schema

```sql
ALTER TABLE public.profiles 
ADD COLUMN role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin', 'superadmin'));
```

### Politici RLS (Row Level Security)

- Utilizatorii pot vedea și actualiza propriul profil
- Doar superadmin poate modifica rolurile
- Admin și superadmin pot vedea toate profilurile

### Funcții Utilitare

- `get_user_role(user_id)` - Returnează rolul unui utilizator
- `has_role_or_higher(user_id, required_role)` - Verifică ierarhia rolurilor

## Utilizare

### 1. Verificarea Rolului în Componente

```typescript
import { useRoleAccess } from '../hooks/useRoleAccess';

const MyComponent = () => {
  const { userRole, canManageUsers } = useRoleAccess();
  
  return (
    <View>
      <Text>Rolul tău: {userRole}</Text>
      {canManageUsers && <AdminButton />}
    </View>
  );
};
```

### 2. Protejarea Conținutului

```typescript
import { SuperAdminOnly, RoleGuard } from '../components/RoleGuard';

<SuperAdminOnly>
  <Text>Doar superadmin poate vedea asta</Text>
</SuperAdminOnly>

<RoleGuard requiredRoleOrHigher="admin">
  <Text>Admin și superadmin pot vedea asta</Text>
</RoleGuard>
```

### 3. Gestionarea Rolurilor

```typescript
const { updateUserRole } = useProfile();

const handleRoleChange = async (userId: string, newRole: UserRole) => {
  const result = await updateUserRole(userId, newRole);
  if (result.success) {
    console.log('Rol actualizat cu succes');
  }
};
```

## Securitate

### Frontend
- Verificări de rol în toate componentele sensibile
- Afișare condițională a funcționalităților
- Validare în servicii înainte de apelurile API

### Backend (Supabase)
- Politici RLS pentru protejarea datelor
- Verificări de permisiuni în funcții
- Validări la nivel de bază de date

## Ierarhia Rolurilor

```
SuperAdmin (3) > Admin (2) > User (1)
```

- **User**: Poate vedea și edita propriul profil
- **Admin**: Toate permisiunile User + poate vedea toți utilizatorii
- **SuperAdmin**: Toate permisiunile Admin + poate modifica rolurile

## Instalare și Configurare

### 1. Rulează scriptul SQL

```sql
-- Rulează conținutul din database/add_roles.sql în Supabase
```

### 2. Instalează dependențele

```bash
npm install @react-native-picker/picker --legacy-peer-deps
```

### 3. Actualizează primul utilizator ca SuperAdmin

```sql
UPDATE public.profiles 
SET role = 'superadmin' 
WHERE id = 'your-user-id';
```

## Testare

1. **Creează un cont nou** - Ar trebui să aibă rolul 'user' implicit
2. **Setează un utilizator ca superadmin** în baza de date
3. **Testează funcționalitățile**:
   - Utilizatorul normal nu vede butonul "Gestionează utilizatori"
   - SuperAdmin vede și poate accesa ecranul de gestionare
   - SuperAdmin poate modifica rolurile altor utilizatori

## Extensibilitate

Sistemul poate fi extins cu:

- Roluri suplimentare (ex: 'moderator', 'viewer')
- Permisiuni granulare per funcționalitate
- Grupuri de utilizatori
- Audit log pentru schimbările de roluri

## Troubleshooting

### Probleme comune:

1. **Utilizatorul nu vede funcționalitățile admin**
   - Verifică rolul în baza de date
   - Asigură-te că ProfileContext se reîmprospătează

2. **Erori la actualizarea rolurilor**
   - Verifică că utilizatorul curent este superadmin
   - Verifică politicile RLS în Supabase

3. **Probleme de compilare TypeScript**
   - Asigură-te că toate tipurile sunt importate corect
   - Verifică că dependențele sunt instalate