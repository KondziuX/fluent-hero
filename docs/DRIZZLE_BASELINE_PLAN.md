# Plan baseline Drizzle — Etap 3B

Status: **plan, niewykonany** (2026-12-26). Powstał wyłącznie z lokalnych plików. Nie było połączenia z bazą, `pull`, `migrate` ani zapisu.

## 1. Stan wyjściowy
- 8 tabel: `courses`, `units`, `lessons`, `challenges`, `challenge_options`, `user_progress`, `challenge_progress`, `lesson_progress`, plus typ enum `type`.
- W repozytorium nie ma katalogu `drizzle/`. Podczas wcześniejszego odczytu dev-2.0 nie było schematu `drizzle.__drizzle_migrations`. **Zakładamy, że żadna migracja nie była wykonana.**
- Wersje: `drizzle-orm` 0.45.4, `drizzle-kit` 0.31.11, `@neondatabase/serverless` 1.0.2. Nie ma `pg` ani `postgres`.

## 2. Jak naprawdę działa migrator (sprawdzone w `node_modules`)
1. Tworzy `drizzle.__drizzle_migrations (id serial, hash text not null, created_at bigint)`, jeśli brak.
2. Czyta **jeden** wiersz: `order by created_at desc limit 1`.
3. Wykonuje każdą migrację, dla której `created_at` tego wiersza **<** `when` z `meta/_journal.json`.
4. **Hash jest zapisywany, ale nie bierze udziału w decyzji.**

Wnioski:
- Wpisanie samego hasha **nie wystarcza**. Przy `created_at = NULL` Postgres sortuje `NULL` jako pierwszy w `DESC`, a `Number(null) = 0` powoduje ponowne wykonanie wszystkich migracji.
- `created_at` wiersza baseline musi być **równe** `when` wpisu baseline w dzienniku.
- Dwa migratory różnią się: `drizzle-kit migrate` przy tym zestawie zależności używa sterownika `neon-serverless` (WebSocket) i wykonuje migracje **w transakcji**; `drizzle-orm/neon-http/migrator` wykonuje polecenia **pojedynczo, bez transakcji**. Migrujemy wyłącznie przez `drizzle-kit migrate`.

## 3. Skąd wziąć `0000_baseline`
**Z `drizzle-kit generate` (z `db/schema.ts`), nie z `pull`.**
- `pull` zapisuje SQL **zakomentowany** (`/* … */`). Taki plik nie odtworzy schematu w nowej bazie, a po podziale na `--> statement-breakpoint` może dać błąd składni, gdyby został uruchomiony.
- `generate` daje prawdziwe `CREATE TABLE`, dzięki czemu pusta baza zbuduje się od zera, a w istniejącej wpis baseline sprawi, że nie zostaną wykonane.

Próbne `generate` (offline, do katalogu tymczasowego, potem usunięte) pokazało 8 tabel, enum `type`, 7 kluczy obcych i 0 indeksów.

## 4. Ryzyko rozjazdu nazw
`lesson_progress` mogła powstać ze skryptu `db/migrate-lesson-progress.ts`, a nie z Drizzle. Wtedy nazwy różnią się od tego, czego oczekuje `db/schema.ts`:

| Obiekt | Drizzle wygeneruje | Skrypt ręczny |
|---|---|---|
| unikalność `(user_id, lesson_id)` | `lesson_progress_user_id_lesson_id_unique` | `user_lesson_unique` |
| klucz obcy `lesson_id` | `lesson_progress_lesson_id_lessons_id_fk` | `lesson_progress_lesson_id_fkey` |

To hipoteza do sprawdzenia introspekcją. **Domyślne rozwiązanie: dopasować nazwy w `db/schema.ts` do bazy** (zmiana tylko w kodzie, przed `generate`), a nie zmieniać nazw w bazie.

## 5. Procedura (każdy krok z bazą wymaga osobnej zgody)

### Krok 0 — warunki wstępne
- `ALLOWED_DB_HOSTS` ustawione (robi właściciel); efektywny host = endpoint dev-2.0.
- **Niezależna kopia**: `pg_dump --format=custom` (narzędzia ≥ wersji serwera, PostgreSQL 17) poza repozytorium i poza kontem Neon, sprawdzona `pg_restore --list`. Gałąź Neon nie jest niezależną kopią. **Decyzja właściciela: `pg_dump` jest obowiązkowy przed wykonaniem baseline** — także na dev-2.0 (gałąź Neon to tylko dodatek). Bez sprawdzonego pliku kopii krok 4 się nie odbywa.
- Świeża gałąź Neon z dev-2.0 jako poligon.

### Krok 1 — introspekcja (tylko odczyt)
`drizzle-kit pull` z `out` ustawionym na **katalog tymczasowy** (nigdy `./drizzle`), schemat `public`.

### Krok 2 — porównanie
Z katalogiem i `information_schema`/`pg_catalog` porównać: tabele, kolumny, typy, `NOT NULL`, wartości domyślne, nazwy i kolumny PK/UNIQUE/FK, `ON DELETE`, indeksy, enum, sekwencje. Każdą różnicę zapisać i usunąć po stronie `db/schema.ts`. Obiekt istniejący tylko w bazie = stop i decyzja właściciela.

### Krok 3 — generowanie (bez bazy)
`drizzle-kit generate --name baseline` → `drizzle/0000_baseline.sql` + `meta/`. Przejrzeć SQL. Dodać `.gitattributes` (`drizzle/** text eol=lf`), żeby hash pliku nie zależał od końców linii, oraz `drizzle` do `.prettierignore`. Commit.

**Kontrola zgodności:** wygenerowanie baseline do katalogu tymczasowego i porównanie go z `pull` nie może pokazać różnic strukturalnych.

### Krok 4 — wpis historii (zapis do bazy)
`hash` = SHA-256 treści `0000_baseline.sql`, `when` z `meta/_journal.json`. Wartości odczytuje mały skrypt (przez `readMigrationFiles`, żeby liczyć tak samo jak migrator), ze strażą `db/guard`. Transakcja odpowiadająca:

```sql
BEGIN;
CREATE SCHEMA IF NOT EXISTS drizzle;
CREATE TABLE IF NOT EXISTS drizzle.__drizzle_migrations (
  id SERIAL PRIMARY KEY, hash text NOT NULL, created_at bigint
);
INSERT INTO drizzle.__drizzle_migrations (hash, created_at)
SELECT '<hash>', <when>
WHERE NOT EXISTS (SELECT 1 FROM drizzle.__drizzle_migrations);
COMMIT;
```
Skrypt przerywa, jeśli tabela historii ma już wiersze albo brakuje którejś z 8 tabel.

### Krok 5 — potwierdzenie, że baseline nie wykona się ponownie
1. Odczyt: dokładnie 1 wiersz, `created_at` = `when`, `hash` zgodny, brak `NULL`.
2. Skrypt „oczekujące” (tylko odczyt): porównuje dziennik z `created_at` → **0 oczekujących**.
3. Na poligonie: `drizzle-kit migrate` → nadal 1 wiersz, schemat i liczniki bez zmian. (Ponowne `CREATE TABLE` skończyłoby się błędem „already exists” i wycofaniem transakcji.)
4. `drizzle-kit generate` → „No schema changes”. `drizzle-kit check` bez błędów.
5. Dopiero potem kroki 4–5 na dev-2.0.

### Liczniki bazowe (przed i po)
challenge_options 92 • challenge_progress 0 • challenges 23 • courses 1 • lesson_progress 5 • lessons 7 • units 1 • user_progress 2. Przed operacją zliczyć ponownie; wynik po operacji musi być identyczny.

## 6. Migracje addytywne (od Etapu 5)
- Dozwolone: `CREATE TYPE`, `CREATE TABLE`, `CREATE INDEX`, nowe kolumny dopuszczające `NULL` lub z bezpieczną wartością domyślną.
- Zabronione bez osobnej zgody: `DROP`, `TRUNCATE`, `RENAME`, zmiana typu, zaostrzanie `NOT NULL`, `DELETE`/`UPDATE` istniejących danych. Stare tabele zostają nietknięte.
- Każdy wygenerowany SQL czytamy przed uruchomieniem. Pytanie `generate` o zmianę nazwy = stop.
- Kolejność: `generate` → przegląd → commit → poligon → dev-2.0 → liczniki → (zgoda) produkcja.
- Po baseline **nie używamy `db:push`** (omija historię). Skrypt `db:push` do usunięcia z `package.json` przy wdrażaniu baseline.
- Nie edytujemy zastosowanych plików SQL ani dziennika.

## 7. Weryfikacja i wycofanie
| Sytuacja | Wycofanie |
|---|---|
| Błąd w krokach 1–3 | brak zapisów w bazie; cofnąć zmiany w repozytorium |
| Błędny wpis baseline | `DELETE FROM drizzle.__drizzle_migrations WHERE hash = '<hash>';` — nie dotyka tabel aplikacji |
| Nieudana migracja addytywna | transakcja `drizzle-kit migrate` wycofuje całość; sprawdzić liczniki |
| Udana, ale błędna migracja | nowa migracja naprawcza; w ostateczności odtworzenie gałęzi Neon / `pg_restore` do **nowej** bazy i przełączenie po zgodzie |

Produkcja: osobny etap i osobna zgoda, z własnym porównaniem schematu (krok 2), świeżym `pg_dump` i licznikami. Nie zakładamy, że produkcja jest identyczna z dev-2.0.

## 8. Czego ten plan nie potwierdza
Rzeczywistych nazw ograniczeń w bazie, wersji serwera, działania `drizzle-kit migrate` przez WebSocket na tym komputerze. To wyjdzie w krokach 1 i 5.
