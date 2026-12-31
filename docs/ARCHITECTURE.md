# Architektura

## Stos (zweryfikowany)
Next.js 16.5.3 (App Router, Turbopack) • React 19.2.3 • TypeScript 5.9 (strict) • Tailwind 4.1 • Clerk (`@clerk/nextjs` 6.39) • Neon Postgres 17 (`@neondatabase/serverless`, sterownik `neon-http`) • Drizzle ORM 0.45 / drizzle-kit 0.31 • Zod 4 • Vitest 4. Node 24.

## Struktura katalogów (stan obecny)
```
app/            trasy (App Router); /sign-in, /sign-up, /brak-dostepu, /learn, /lesson/..., ...
actions/        Server Actions (stary system lekcji/XP — do przebudowy)
components/     komponenty UI
data/           stare treści fiszek zapisane w kodzie (do migracji do bazy)
db/             schema.ts, index.ts, guard.ts, skrypty (seed, update-*, clear-*, migrate-*)
lib/            czyste funkcje: env, auth, access, db-guard (+ testy *.test.ts)
public/sw.js    service worker (tylko statyczne pliki); app/manifest.ts, public/icons/
middleware.ts   Clerk + ograniczenie dostępu (w Next 16 docelowo proxy.ts)
```

## Uwierzytelnianie i dostęp
- Clerk (instancja Development). Trasy publiczne: `/`, `/sign-in`, `/sign-up`, `/brak-dostepu`; reszta za `auth.protect()`.
- `lib/access.ts`: `ALLOWED_USER_IDS` — zalogowane konto spoza listy trafia na `/brak-dostepu`. Pusta lista: otwarte w dev, **zamknięte w produkcji**.
- Middleware nie jest jedyną barierą — każda akcja serwerowa i zapytanie sprawdza `auth()` (znana podatność w starszym Clerku zaadresowana aktualizacją).

## Baza danych
- Gałąź Neon `dev-2.0` do pracy; produkcja i gałąź `backup-…` poza zasięgiem.
- **Straż środowiska**: `db/guard.ts` (import jako pierwszy w skryptach i w `drizzle.config.ts`) oraz `db/index.ts` (w dev) sprawdzają endpoint z `DATABASE_URL` względem `ALLOWED_DB_HOSTS`. Logika w `lib/db-guard.ts` (czysta, testowana); komunikaty bez hasła.
- Obecny schemat (8 tabel, stary system): courses, units, lessons, challenges, challenge_options, user_progress, challenge_progress, lesson_progress. Zostają nietknięte.
- Brak historii migracji Drizzle — potrzebny **baseline** (Etap 3). Procedura: [DRIZZLE_BASELINE_PLAN.md](DRIZZLE_BASELINE_PLAN.md). O ponownym wykonaniu decyduje `created_at` w `drizzle.__drizzle_migrations`, nie hash.

## Planowany model danych (Etap 5+)
`phrases` (stabilne `public_id`, `legacy_id` z `G1-01`…, `owner_user_id` NULL = treść wbudowana) • `constructions` • `categories` • `user_priorities` • `transfer_prompts` • `reaction_prompts` • `conversation_scenarios` + `scenario_turns` • `opinion_topics` • `user_phrase_selection` • `phrase_reviews` (append-only, źródło prawdy) • `phrase_progress` (pochodna) • `training_sessions` • `user_settings`.

`user_settings.priority_share`: udział nowych fraz z priorytetów, domyślnie 70 (%), konfigurowalny, walidowany po stronie serwera (0–100).

## Zapisy: atomowość i idempotencja
Klient generuje `client_event_id`; unikalny indeks `(user_id, client_event_id)`.

**Samo `db.batch()` nie daje idempotencji** — daje tylko jedną transakcję. Aktualizacja postępu musi zależeć od tego, czy zdarzenie **rzeczywiście zostało dodane**:
- preferowane jedno polecenie SQL: `WITH ins AS (INSERT INTO phrase_reviews … ON CONFLICT (user_id, client_event_id) DO NOTHING RETURNING …) INSERT INTO phrase_progress … SELECT … FROM ins ON CONFLICT … DO UPDATE …`;
- gdy zdarzenie już istnieje, `ins` jest puste i postęp się nie zmienia;
- nowy stan liczony w SQL z bieżącego wiersza (np. `streak + 1`), a nie z wartości odczytanej wcześniej przez aplikację, żeby dwa równoległe zdarzenia się nie nadpisały.

**Wymagane testy (Etap 7, na dev-2.0 lub poligonie):** ponowienie tego samego żądania, podwójne kliknięcie, dwa równoległe żądania z tym samym `client_event_id`, dwa równoległe różne zdarzenia tej samej frazy, błąd w połowie zapisu.

## Moduły treningu i głosu (Etap 6–7)
- `features/voice` — `voices.ts` (czysta logika), `use-speech.ts` (Web Speech API), `voice-settings.tsx`. Ustawienia w `localStorage`.
- `features/training` — `session.ts` (kolejka i powroty, czyste funkcje), `recorder.ts` (port zapisu; dziś pamięć), komponenty fiszek.
- `features/phrases` — `repo.ts` (źródło fraz; dziś `content/*.json`), `highlight.ts`.
- `features/personalization` — `preferences.ts` i `selection.ts` (czysta logika 80/20), zapis w `localStorage` pod kluczem z ID konta z `auth()`.
- `features/my-phrases` — `model.ts` (operacje), `storage.ts` (zapis lokalny na konto), `transfer.ts` (JSON/CSV). Neon zastąpi `storage.ts`; identyfikatory `MY-…` zostają.

Podłączenie Neon podmienia tylko `repo.ts` i implementację `ReviewRecorder`; ekrany zostają.

## Warstwa repozytoriów i uprawnienia
Wszystkie zapytania o frazy i postęp przez `features/*/repo.ts` z `userId` z `auth()`.

| Operacja na frazie | Warunek |
|---|---|
| Odczyt | `owner_user_id = userId OR owner_user_id IS NULL` |
| Edycja, archiwizacja | wyłącznie `owner_user_id = userId` |
| Tworzenie | `owner_user_id` ustawia serwer na `userId`; klient go nie przekazuje |

- Frazy wbudowane są dla zwykłego użytkownika **tylko do odczytu**. Warunek `owner_user_id IS NULL` nie może wystąpić w żadnym zapytaniu modyfikującym.
- Prywatne frazy edytuje tylko właściciel. Treść wbudowaną zmienia wyłącznie kontrolowany import.
- Własne frazy są archiwizowane (`archived_at`), nie usuwane; historia powtórek zostaje.
- Testy izolacji: A nie czyta, nie edytuje i nie archiwizuje fraz B ani fraz wbudowanych, nawet znając ID.
- Import JSON/CSV: walidacja Zod, limit rozmiaru, `publicId` i właściciel nadawane przez serwer (import nie może nadpisać cudzej ani wbudowanej frazy), ochrona przed formułami przy eksporcie CSV.

## PWA
Manifest, ikony, service worker: cache wyłącznie statycznego shellu i strony offline; trasy zalogowane `network-only`. Weryfikacja: DevTools (Application → Cache Storage po wylogowaniu pusty) i prawdziwy Android.

## Zasady architektoniczne (Clean Code, z MASTER PROMPTU)
Czytelne nazewnictwo • logika biznesowa oddzielona od interfejsu • pojedyncza odpowiedzialność modułów i komponentów • brak zbędnego powielania • brak nadmiernych abstrakcji • tylko potrzebne zależności • TypeScript • obsługa błędów • autoryzacja każdej operacji serwerowej i weryfikacja dostępu do danych użytkownika • testy kluczowych mechanizmów • zgodność z istniejącymi danymi. Refaktoryzacja przyrostowa: nie przepisujemy całej aplikacji bez uzasadnienia; stare tabele i dane zostają.

## Planowane interfejsy
- `ConversationEngine` — przygotowane dialogi w v1; później podpięcie AI (tylko za zgodą właściciela, klucz po stronie serwera, nigdy w kodzie frontendowym).
- Warstwa głosu (TTS/STT) za interfejsem, z wykrywaniem braku głosu i brakiem obowiązkowego mikrofonu.
- `lib/srs.ts` — czysta funkcja harmonogramu powtórek 1/3/7/14/30 dni, z testami.

## Testy
Vitest, tylko logika czysta (bez bazy): `lib/db-guard.test.ts`, `lib/access.test.ts`. Testy integracyjne zapisów — na `dev-2.0` w późniejszych etapach.

## Hosting
Brak konfiguracji wdrożenia w repozytorium (`vercel.json`, `.github`, Dockerfile). Nie zakładamy żadnego hostingu; gałąź 2.0 jest publikowana na GitHubie bez wdrożeń (zasady: CLAUDE.md).
