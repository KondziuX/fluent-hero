# Przygotowanie do baseline (dev-2.0) — kolejność

Uzupełnia [DRIZZLE_BASELINE_PLAN.md](DRIZZLE_BASELINE_PLAN.md) (tam szczegóły techniczne). Wykonujemy po jednym kroku; po każdym właściciel potwierdza. Produkcja i gałąź `backup-…` pozostają nietknięte.

## A. Zanim cokolwiek dotknie bazy

**Kolejność od 2026-12-26** (w Clerk nie było żadnego konta; poprzednie usunięto świadomie, nauka od zera): A1 ✅ → rejestracja nowego konta przez `/sign-up` i test logowania (bez klikania `Rozpocznij kurs`, bo to zapisuje do bazy) → A2 → A3 → A4 → reszta A5 (odmowa dostępu) → B.

| # | Krok | Kto | Stan 2026-12-26 |
|---|---|---|---|
| A1 | `ALLOWED_DB_HOSTS` w `.env.local` | właściciel | ✅ sprawdzone |
| A2 | `ALLOWED_USER_IDS` w `.env.local` | właściciel | ✅ sprawdzone |
| A3 | Narzędzia PostgreSQL (`pg_dump`, `pg_restore`) | właściciel | brak |
| A4 | Backup `pg_dump` i jego weryfikacja | właściciel + Claude | — |
| A5 | Test logowania i odmowy dostępu | właściciel + Claude | — |

Klucze w menedżerze haseł, kopia `.clerk` i Restrictions w Clerk są zalecane, ale nie blokują baseline na dev-2.0.

### A1. ALLOWED_DB_HOSTS
Jedna linia w `.env.local`. Wartość to pierwszy człon hosta z `DATABASE_URL` (fragment po `@`, do pierwszej kropki, zaczyna się od `ep-`; końcówkę `-pooler` można pominąć):

```
ALLOWED_DB_HOSTS=ep-...
```

Sprawdzenie (bez połączenia): Claude porównuje wartość z `DATABASE_URL` i z endpointem dev-2.0, wypisując tylko „zgodne / niezgodne”.

### A2. ALLOWED_USER_IDS
ID swojego konta: Clerk Dashboard → instancja Development → Users → konto → „User ID” (`user_...`).

```
ALLOWED_USER_IDS=user_...
```

Kilka kont oddzielamy przecinkami. ID nie wpisujemy do dokumentów ani do czatu.

### A3. Narzędzia PostgreSQL
Klient w wersji **nie niższej niż serwer** (serwer: 17). Instalator z postgresql.org (EDB) → w wyborze składników tylko „Command Line Tools”. Lokalny serwer bazy nie jest potrzebny.

### A4. Backup i weryfikacja
- Miejsce: `E:\Kondzio\Backups\fluent-hero\db\` (poza repozytorium i poza Neon). Plik zawiera dane osobowe — nie wysyłać i nie commitować.
- Uruchamia się przez skrypt `scripts/backup-db.ps1` (powstaje w tym kroku), który: sprawdza endpoint z `.env.local` przeciw `ALLOWED_DB_HOSTS`; używa połączenia bezpośredniego (bez `-pooler`); przekazuje hasło przez `PGPASSWORD`, nie w argumentach; wykonuje `pg_dump --format=custom --no-owner`. `pg_dump` tylko czyta bazę.
- Weryfikacja: (1) kod wyjścia 0 i plik > 0 B; (2) `pg_restore --list` pokazuje `TABLE DATA` dla 8 tabel: `courses`, `units`, `lessons`, `challenges`, `challenge_options`, `challenge_progress`, `lesson_progress`, `user_progress`; (3) `pg_restore --data-only --file=<tymczasowy>` i porównanie liczby wierszy z licznikami z planu (92, 0, 23, 1, 5, 7, 1, 2 — po świeżym zliczeniu); plik tymczasowy usuwamy; (4) zapis SHA-256 pliku obok kopii.
- Próbne odtworzenie do pustej bazy nie jest wymagane przed baseline (baseline nie zmienia tabel aplikacji); zalecane przed produkcją.

### A5. Test rejestracji, logowania i dostępu
Na `http://localhost:3000`, na dev-2.0, **po** A4 (rejestracja i start kursu zapisują wiersz w bazie).

| # | Próba | Oczekiwane |
|---|---|---|
| 1 | Okno incognito, wejście na `/learn` bez logowania | przekierowanie do logowania |
| 2 | Logowanie własnym kontem z listy | `/learn` działa, widać dotychczasowy postęp |
| 3 | Wylogowanie i ponowne `/learn` | przekierowanie do logowania |
| 4 | Rejestracja drugiego, testowego konta (adres z dopiskiem `+clerk_test`, instancja Development) | konto powstaje |
| 5 | To konto wchodzi na `/learn`, `/courses`, `/lesson`, `/admin` | `/brak-dostepu` |
| 6 | Po teście | konto testowe usuwa właściciel w Clerk; liczniki `user_progress` bez zmian (odmowa następuje przed zapisem) |

Jeśli Restrictions w Clerk blokują rejestrację, krok 4 wykonujemy przed ich włączeniem, a potem sprawdzamy, że rejestracja jest niemożliwa. Po zmianie `.env.local` serwer trzeba uruchomić ponownie.

Znane ograniczenie: lista działa w middleware; stare akcje serwerowe sprawdzają tylko zalogowanie (PLAN.md, kwestia 10).

## B. Baseline (drizzle-kit 0.31.11, drizzle-orm 0.45.4)

Numery kroków jak w DRIZZLE_BASELINE_PLAN.md; każdy krok z bazą za osobną zgodą.

1. Świeża gałąź Neon z dev-2.0 jako poligon (właściciel); jej endpoint tymczasowo na `ALLOWED_DB_HOSTS`.
2. `drizzle-kit pull` do katalogu tymczasowego (odczyt) i porównanie ze schematem.
3. `drizzle-kit generate --name baseline` (bez bazy), przegląd SQL, commit.
4. Wpis do `drizzle.__drizzle_migrations` — najpierw na poligonie.
5. Na poligonie: 0 oczekujących migracji, `drizzle-kit migrate` niczego nie zmienia, `generate` → „No schema changes”.
6. Zliczenie, wpis na dev-2.0, ponowne zliczenie i kontrola.
7. Usunięcie skryptu `db:push` z `package.json`, aktualizacja PLAN.md i CHANGELOG.md.
