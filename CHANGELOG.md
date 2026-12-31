# Changelog

Format: najnowsze na górze. Gałąź `feature/fluent-hero-2`. Starsze wpisy „bez pusha” opisują stan z chwili ich powstania.

## Etap 10B — Moje frazy (2026-12-31)
- feat(my-phrases): dodawanie i edycja fraz PL/EN z kategorią, konstrukcją i kontekstem; wyszukiwanie, filtry, archiwizacja zamiast usuwania; stabilne ID.
- feat(my-phrases): trening głosowy wybranych fraz na obecnych fiszkach.
- feat(my-phrases): import i eksport JSON/CSV z walidacją, podglądem i ochroną przed duplikatami; import niczego nie nadpisuje.
- Zapis tylko lokalny, osobno dla konta; bez synchronizacji, bazy i SRS. Etap 10A zatwierdzony.

## Etap 10A — priorytety nauki (2026-12-31)
- feat(personalization): wybór trzech z 10 kategorii i proporcja 50–100% (domyślnie 70/30) w Ustawieniach.
- feat(training): fiszki losują karty według priorytetów; brakujące miejsca uzupełniają pozostałe kategorie. To losowanie, nie SRS.
- Zapis preferencji w `localStorage`, osobno dla konta; bez bazy.

## Zasady publikacji (2026-12-31)
- docs: właściciel zezwolił na automatyczny push po przetestowanym etapie, wyłącznie na `origin/feature/fluent-hero-2`; repozytorium pozostaje publiczne. Zakaz `main`, force push, deploy i publikacji sekretów. Baza, dev-2.0 i migracje — bez zmian.

## Etap 9 — Symulacja rozmowy i Wyrażanie opinii (2026-12-31)
- feat(conversation): scenariusze SC-01–SC-05 z przygotowanym dialogiem za interfejsem `ConversationEngine`; lektor, opcjonalne podpowiedzi, przykłady i samoocena po rozmowie.
- feat(opinions): tematy OP-01–OP-06, pętla opinia → uzasadnienie → przykład → kontrargument → odpowiedź → podsumowanie; licznik 30–120 s niczego nie przerywa.
- content: przykładowe odpowiedzi i wypowiedzi — szkic do akceptacji właściciela.
- Działa bez mikrofonu i głosu; bez automatycznej oceny i pomiaru mówienia; stan tylko w pamięci. Etap 8 zatwierdzony.

## Etap 8 — Transfer i Szybka reakcja (2026-12-31)
- feat(training): moduł „Szybka reakcja” z dwoma ćwiczeniami na 60 zatwierdzonych frazach; wybór konstrukcji lub zestaw mieszany, do 10 zadań.
- Transfer: konstrukcja i nowa sytuacja, przykład na żądanie. Reakcja: pytanie po angielsku, licznik 3/5/8/10 s lub bez, start po odsłuchu; bez kar.
- Odsłuch 1× i 0,75×, samoocena; działa bez mikrofonu i bez głosu. Stan tylko w pamięci, bez automatycznej oceny.
- feat(voice): lektor zgłasza koniec odsłuchu i można go zatrzymać.
- Test właściciela lektora i fiszek zakończony pozytywnie.

## Etap 6 i interfejs Etapu 7 (2026-12-26)
- feat(voice): lektor Web Speech API (pl-PL, en-US, en-GB), wybór głosu, 1× i 0,75×, odsłuch próbny, obsługa braku głosu; ustawienia na urządzeniu.
- feat(training): fiszki głosowe na 60 zatwierdzonych frazach, sesje po 10, powroty trudnych fraz po 3–5 kartach (maks. 2), konstrukcja wyróżniona w zdaniu.
- ui: ikony i opisy trybów, nagłówek „Fluent Hero”; „Kontynuuj trening” prowadzi do fiszek.
- **Wyniki są tylko w pamięci przeglądarki.** Trwały zapis i SRS — później; Etap 7 nieukończony.

## Etap 4 — nowy interfejs (2026-12-26)
- feat(ui): ciemny motyw na tokenach (#101418 / #20262E / #5EE6A0), układ mobile-first, dolna nawigacja Start / Moje frazy / Postępy / Ustawienia.
- feat(ui): nowy ekran Start i szkielety pozostałych ekranów; funkcje z przyszłych etapów oznaczone „Wkrótce”, bez fikcyjnych statystyk.
- ui: ukryte XP, serca, sklep, ranking, misje i blokady lekcji (usunięte komponenty i strony; stare adresy przekierowują). Stare lekcje pod `/lekcje`. Dane w bazie bez zmian, XP nadal się zapisuje.
- quiz: błędna odpowiedź nie odbiera już serc.
- feat(pwa): manifest, ikony, service worker (cache tylko statycznych plików), strona offline.
- 3B (baseline) odłożony decyzją właściciela; bez migracji i zmian schematu.

## Etap 3B — przygotowanie (2026-12-26)
- docs: `BASELINE_PRZYGOTOWANIE.md` — zabezpieczenia przed baseline, backup `pg_dump`, test dostępu, kolejność. Baseline niewykonany.

## Etap 3A zakończony (2026-12-26)
- content: poprawki PH-0002, 0029, 0036, 0040, 0042, 0047, 0059 (właściciel) oraz 0020, 0046, 0050 (przegląd rozbieżności); partia 01 = `approved`.

## Partia 01 fraz (2026-12-26)
- Etap 3A zatwierdzony; dodatkowo: 70/30 konfigurowalne, pełny harmonogram SRS w pętlach, `pg_dump` obowiązkowy przed baseline.
- content: 60 fraz B1/B2 (`content/phrases/batch-01.json` i `.md`), status `review`.
- feat(content): schemat Zod i testy treści (`lib/content-schema.ts`).

## Etap 3 — rozpoczęty (2026-12-26)
- docs: `CONTENT_PLAN.md` — kategorie, 30 konstrukcji, struktura frazy, 5 pętli, 5 scenariuszy, 6 tematów opinii (do akceptacji).
- docs: `DRIZZLE_BASELINE_PLAN.md` — plan baseline oparty na zainstalowanym migratorze (niewykonany).
- docs: doprecyzowane uprawnienia do fraz i idempotencja (`ARCHITECTURE.md`) oraz wymagania w `PRODUCT_SPEC.md` i `LEARNING_METHOD.md`.
- Bez połączeń z bazą, migracji, zmian zależności i pusha.

## Poprawka 2026-12-23
- fix(nav): usunięto linki „Powtórki” do nieistniejącej trasy `/reviews` (404). Powtórki wrócą w Etapie 7.

## Stan na koniec dnia 2026-12-20
- Etap 2 **zatwierdzony** przez właściciela z udokumentowanymi wyjątkami (stary kod, 36 uwag ESLint). Etap 3 **nie rozpoczęty**.
- Nowe moduły muszą spełniać Clean Code, mieć testy i przechodzić lint bez nowych uwag (patrz `docs/PLAN.md`).
- Gałąź `feature/fluent-hero-2`: 14 commitów lokalnych, bez pusha. Brak migracji, brak zmian w bazie.
- Dodano `docs/WZNOWIENIE.md` — instrukcja wznowienia pracy w nowej sesji.
- Otwarte kwestie bezpieczeństwa: lista w `docs/PLAN.md`.

## Etap 2 — Clean code, testy, dokumentacja (2026-12-20)
- docs: dodano `CLAUDE.md`, `docs/LEARNING_METHOD.md`, `PRODUCT_SPEC.md`, `ARCHITECTURE.md`, `AUDIT.md`, `PLAN.md`, `CHANGELOG.md`; treść zweryfikowana z pełnym tekstem MASTER PROMPTU i korektami właściciela (6 filarów, pętla 7 kroków, moduły, głos, design, statystyki, zasady bezpieczeństwa i Clean Code).
- feat(security): ograniczenie dostępu do wskazanych kont (`ALLOWED_USER_IDS`), strona `/brak-dostepu`; usunięto nieużywaną publiczną trasę `/api/uploadthing`.
- feat(security): straż środowiska bazy (`ALLOWED_DB_HOSTS`) dla skryptów `db/*`, `drizzle.config.ts` i serwera dev.
- chore(repo): `.env.example`, `.prettierrc`, `.editorconfig`, `.prettierignore`; `dev.log` usunięty z repozytorium i ignorowany; `AGENTS.md` (generowany przez Next).
- chore(dev): `dotenv`, `tsx`, `vitest` jako devDependencies projektu; skrypty `test`, `test:watch`.
- Testy: 16 testów jednostkowych (straż bazy, kontrola dostępu).

## Naprawa uruchamiania lokalnego (2026-12-20)
- fix(dev): `npm run dev` = `next dev -H localhost` (z `127.0.0.1` Clerk/Next kończyły się HTTP 500); `npm run lint` = `eslint .`.

## Aktualizacje bezpieczeństwa (2026-12-20)
- `@clerk/nextjs` 6.36.7 → 6.39.12; `next` + `eslint-config-next` 16.1.1 → 16.5.3; `drizzle-orm` 0.45.1 → 0.45.4; `drizzle-kit` → 0.31.11 (w projekcie); `zod` 4.3.5 → 4.6.7.
- `npm audit fix` (bez `--force`): 17 zmian pośrednich w lockfile.
- Audyt: 24 → 4 umiarkowane (dev-only, łańcuch drizzle-kit); 0 w zależnościach produkcyjnych.

## Przygotowanie (2026-12-20)
- Tag lokalny `backup/pre-2.0-2026-12-20`, gałąź `feature/fluent-hero-2`, lockfile (flagi `peer`).
