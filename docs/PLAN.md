# Plan etapów i aktualny status

Stan na **2026-12-31**. Gałąź lokalna `feature/fluent-hero-2` (publikowana na `origin/feature/fluent-hero-2`; repozytorium publiczne), tag lokalny `backup/pre-2.0-2026-12-20`. Baza: Neon `dev-2.0`.

Zasady stałe: wszystko na `dev-2.0`; migracje produkcyjne dopiero po zgodzie właściciela, świeżym backupie i próbie na dev; **po każdym przetestowanym etapie commit i automatyczny push wyłącznie na `origin/feature/fluent-hero-2`** (po kontroli sekretów); bez pusha na `main`, bez force push i bez automatycznych wdrożeń; każdy krok to osobny commit. Pełne zasady: [../CLAUDE.md](../CLAUDE.md).

## Status etapów

| Etap | Zakres | Status |
|---|---|---|
| 1 | Zabezpieczenie projektu: tag i bundle, gałąź, Neon `dev-2.0` + snapshot, `.env.local`, Clerk claimed | ✅ zrobione (otwarte punkty właściciela niżej) |
| 1b | Aktualizacje bezpieczeństwa (Clerk, Next, Drizzle, Zod, `npm audit fix` bez `--force`) | ✅ zrobione |
| 1c | Naprawa uruchamiania lokalnego (`-H localhost`), skrypt `lint` | ✅ zrobione |
| **2** | Clean code, infrastruktura testowa, dokumentacja | ✅ **zatwierdzony przez właściciela** z udokumentowanymi wyjątkami (stary kod, ESLint) |
| **3** | 3A: struktura treści ([CONTENT_PLAN.md](CONTENT_PLAN.md)) • 3B: baseline Drizzle ([DRIZZLE_BASELINE_PLAN.md](DRIZZLE_BASELINE_PLAN.md)) | ◐ **częściowo zakończony**: 3A ✅ (partia 01, 60 fraz, `approved`); 3B **świadomie odłożony** przez właściciela (2026-12-26) — plan gotowy, baseline niewykonany |
| **4** | Szkielet 2.0: ciemny motyw, dolna nawigacja, PWA, ukrycie serc/sklepu/rankingu/misji/blokad w UI | ✅ kierunek zaakceptowany przez właściciela; test PWA na telefonie przed nami |
| 5 | Model treści (migracje addytywne) + idempotentny import ~30 fraz z `data/flashcards.ts` | |
| **6** | Głos: TTS, wybór głosu, tempo, Ustawienia | ✅ sprawdzony przez właściciela (lektor i fiszki, wynik pozytywny); test na Androidzie przed nami |
| 7 | Pętla nauki — rdzeń: fiszki głosowe, zapis idempotentny, `lib/srs.ts` (1/3/7/14/30) | ◐ **częściowo**: interfejs fiszek i sesja w pamięci; **brak trwałego zapisu i SRS** (czekają na 3B i 5) |
| **8** | Transfer + Szybka reakcja | ✅ zatwierdzony przez właściciela |
| **9** | Symulacja rozmowy + Wyrażanie opinii (`ConversationEngine`) | ✅ zaimplementowany (stan w pamięci), czeka na sprawdzenie właściciela |
| **10A** | 80/20: trzy priorytety i proporcja przy losowaniu fiszek | ✅ zatwierdzony przez właściciela |
| **10B** | Moje frazy: dodawanie, edycja, filtry, archiwum, import/eksport, trening | ✅ zaimplementowany (zapis lokalny), czeka na sprawdzenie właściciela; izolacja po stronie serwera dopiero z Neon |
| 11 | Mikrosesje 2/5/10 min + tryb audio-only | |
| 12 | Postępy i statystyki | |
| 13 | Treść 150–200 fraz B1/B2 (partiami do akceptacji), opcjonalne STT, sprzątanie | |

## Dokładny stan po Etapie 2
- **Stos:** Next 16.5.3, React 19.2.3, TypeScript 5.9 (strict), Tailwind 4.1, Clerk 6.39.12, drizzle-orm 0.45.4 / drizzle-kit 0.31.11, Zod 4.6.7, Vitest 4.1.12, Node 24.
- **Weryfikacja końcowa:** `npm run typecheck` ✅ • `npm test` ✅ 16/16 • `npm run build` ✅ • `npm audit --omit=dev` = **0** • `npm audit` = 4 umiarkowane (dev-only, łańcuch drizzle-kit → `@esbuild-kit/*` → esbuild; „naprawa” npm to major-downgrade drizzle-kit — **nie stosować**).
- **ESLint:** po Etapie 4 zostały 24 problemy (7 błędów, 17 ostrzeżeń), wyłącznie w starym kodzie (`actions/*`, `app/lesson/*`, `app/intro/*`, `db/*`). Po Etapie 2 było ich 36.
- **Baza dev-2.0 (liczniki bazowe, bez zmian):** challenge_options 92 • challenge_progress 0 • challenges 23 • courses 1 • lesson_progress 5 • lessons 7 • units 1 • user_progress 2. Brak schematu `drizzle.__drizzle_migrations` (do baseline w Etapie 3). **Żadna migracja nie była uruchomiona.**
- **Dane historyczne:** nietknięte. Stare konto Clerk usunięte przez właściciela celowo; jego wiersze to osierocona historia (bez przenoszenia). Nauka startuje od zera.

## Standard dla nowych modułów (obowiązuje od teraz)
Każdy nowy moduł musi: (1) spełniać zasady Clean Code z `CLAUDE.md`, (2) mieć testy Vitest dla logiki, (3) przechodzić `typecheck`, `npm test` i `eslint` **bez nowych błędów i ostrzeżeń** (plik nowy = 0 uwag), (4) nie używać `any`, (5) pobierać `userId` tylko z `auth()`. Wyjątek dotyczy wyłącznie starego kodu wymienionego wyżej.

## Pozostałe zadania techniczne
- **Teraz:** właściciel testuje „Moje frazy” (10B) i akceptuje przykładowe wypowiedzi (`content/conversations.json`, `content/topics.json`, status `draft`). Etap 11 nierozpoczęty.
- Moje frazy: `localStorage` rozdziela konta, ale nie chroni danych i nie synchronizuje. Po 3B i 5 przenieść do Neon (filtr właściciela, testy izolacji) i zaimportować zapis lokalny po identyfikatorach `MY-…`.
- Priorytety dotyczą tylko losowania fiszek głosowych; nie są SRS ani doborem nowych fraz (brak historii nauki). Po 3B i 5 przenieść zapis z `localStorage` do bazy.
- Etap 8, ograniczenia: dla jednej konstrukcji są tylko 2 pytania (reakcja) i 2–8 zadań (transfer); pełne 10 daje zestaw mieszany. Więcej treści w kolejnych partiach.
- Etap 7, do zrobienia: akcja serwerowa w miejsce `features/training/recorder.ts`, frazy z Neon w `features/phrases/repo.ts`, `lib/srs.ts`, priorytety 70/30 także przy doborze nowych fraz (dziś tylko losowanie, Etap 10A).
- **Etap 5 wymaga najpierw 3B** (migracje addytywne po baseline i po `pg_dump`).
- Etap 4, do sprawdzenia: instalacja PWA i wygląd na prawdziwym Androidzie (wymaga adresu HTTPS albo przekierowania portu przez USB); widgety Clerk są po angielsku (polska lokalizacja to nowa zależność `@clerk/localizations` — za zgodą).
- Treść: partia 01 zatwierdzona; kolejne partie (do 200) w Etapie 13 lub na wyraźną prośbę.
- Etap 3B (odłożony): wykonanie [DRIZZLE_BASELINE_PLAN.md](DRIZZLE_BASELINE_PLAN.md) — każdy krok z bazą za osobną zgodą; najpierw otwarte kwestie bezpieczeństwa nr 1 i 6. **Przed baseline obowiązkowy niezależny `pg_dump`.**
- Migracja `middleware.ts` → `proxy.ts` (ostrzeżenie Next 16).
- Ustawienie `turbopack.root` (ostrzeżenie o lockfile w katalogu nadrzędnym).
- Neutralizacja/usunięcie jednorazowych skryptów `db/clear-old-progress.ts`, `db/update-*.ts`, `db/migrate-lesson-progress.ts` po Etapie 5 (za zgodą).
- Plan aktualizacji drizzle-kit, gdy pojawi się wersja usuwająca łańcuch `@esbuild-kit`.

## Otwarte kwestie bezpieczeństwa
| # | Kwestia | Kto | Uwagi |
|---|---|---|---|
| 1 | `ALLOWED_DB_HOSTS` | — | ✅ ustawione i sprawdzone (2026-12-26) |
| 2 | `ALLOWED_USER_IDS` | — | ✅ ustawione lokalnie (nowe konto). **W produkcji bez listy dostęp jest zamknięty** |
| 3 | Restrictions w Clerk (allowlist / wyłączenie rejestracji) | właściciel | Zależne od planu Clerk; niesprawdzone |
| 4 | Kopia katalogu `.clerk` | właściciel | Nie zrobiona; nie usuwać i nie modyfikować katalogu |
| 5 | Klucze Clerk i connection stringi w menedżerze haseł | właściciel | Niepotwierdzone |
| 6 | `pg_dump` (narzędzia klienckie ≥ 17) | właściciel | Nie zainstalowane; dziś kopia = tylko gałąź Neon `backup-2026-12-20-pre-2.0` (słabsza) |
| 7 | Konfiguracja wdrożenia | właściciel | W repo brak `vercel.json`/`.github`/Dockerfile; na GitHubie brak wdrożeń, workflowów i statusów (2026-12-31). Webhooków i aplikacji GitHub nie dało się sprawdzić bez logowania. Właściciel zezwolił na push gałęzi 2.0; po każdym pushu sprawdzić, czy nie pojawiło się wdrożenie |
| 8 | Produkcyjna baza Neon | — | Niedotykana. Opcjonalne porównanie liczników w SQL Editor Neon (tylko odczyt) |
| 9 | Aplikacja używa instancji Clerk **Development** (klucze testowe) | decyzja | Przejście na Production zmieniłoby ID użytkowników — nie robić bez osobnej decyzji |
| 10 | Brak `proxy.ts`/dodatkowego sprawdzania `auth()` w starych stronach | do przebudowy | Middleware nie może być jedyną barierą — nowe akcje zawsze sprawdzają `auth()` |
| 11 | Service worker | zasada | Zaimplementowany (`public/sw.js`): w pamięci tylko `/_next/static`, ikony i strona offline; test `lib/service-worker.test.ts` |
| 12 | Plik `dev.log` leży na dysku (nietrackowany, ignorowany) | — | Może zawierać stare logi; nie commitować |

## Pokrycie wymagań MASTER PROMPTU przez etapy

| Wymaganie | Etap |
|---|---|
| Filar 1 — mówienie od pierwszego dnia, fiszki głosowe | 6–7 |
| Filar 2 — 80/20 (3 obszary), własne frazy | 10 (kategorie uzgodnione w 3) |
| Filar 3 — transfer, szybka reakcja (5 s, regulowane/wyłączalne), import list | 8, 10 |
| Filar 4 — kontekst, role-play, odpowiedzi własnymi słowami | 9 |
| Filar 5 — mikrosesje 2/5/10, dzienny cel 10–15 min, ~10 fraz, tryb audio-only, czas sesji vs mówienia | 11, 12 |
| Filar 6 — brak kar i żyć, samoocena, naturalniejsza wersja | 4, 7 |
| Pętla 7 kroków | 7–9, 11 (pełna po 9) |
| Inteligentne powtórki 1/3/7/14/30 | 7 |
| Wyrażanie opinii 30–120 s | 9 |
| Statystyki | 12 |
| Głos (TTS, wybór głosu, tempo, akcent en-US/en-GB; STT opcjonalne) | 6 (STT: 13) |
| Dark mode, dolna nawigacja, PWA | 4 |
| Wycofanie serc/sklepu/rankingu/XP/blokad z UI (dane zostają) | 4 |
| 150–200 fraz B1/B2 | 13 (struktura w 3) |
| Zasady bezpieczeństwa i Clean Code | stale; patrz `CLAUDE.md` |
