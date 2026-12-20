# Plan etapów

Zasady stałe: wszystko na `dev-2.0`; migracje produkcyjne dopiero po zgodzie właściciela, świeżym backupie i próbie na dev; **żadnych automatycznych pushów ani wdrożeń**; każdy krok to osobny lokalny commit.

| Etap | Zakres | Status |
|---|---|---|
| 1 | Zabezpieczenie projektu: tag i bundle, gałąź `feature/fluent-hero-2`, Neon `dev-2.0` + snapshot, `.env.local`, Clerk claimed | ✅ zrobione |
| 1b | Aktualizacje bezpieczeństwa (Clerk, Next, Drizzle, Zod, audyt) | ✅ zrobione |
| 1c | Naprawa uruchamiania lokalnego (`-H localhost`), skrypt `lint` | ✅ zrobione |
| **2** | **Clean code, testy, dokumentacja:** zależności dev w projekcie, `.env.example`, formatowanie, straż bazy, ograniczenie dostępu, Vitest, 7 dokumentów | ✅ w tym commicie (do zatwierdzenia) |
| 3 | Baseline Drizzle (pull → porównanie → `0000_baseline` + wpis w `__drizzle_migrations`); arkusz struktury kategorii i konstrukcji do akceptacji | ⏳ po zatwierdzeniu Etapu 2 |
| 4 | Szkielet 2.0: ciemny motyw, dolna nawigacja, PWA (manifest, ikony, SW wg zasad), ukrycie serc/sklepu/rankingu/misji | |
| 5 | Model treści (migracje addytywne) + idempotentny import ~30 fraz z `data/flashcards.ts` | |
| 6 | Głos: TTS, wybór głosu, tempo, Ustawienia | |
| 7 | Pętla nauki — rdzeń: fiszki głosowe, zapis idempotentny, `lib/srs.ts` (1/3/7/14/30) | |
| 8 | Transfer + Szybka reakcja | |
| 9 | Symulacja rozmowy + Wyrażanie opinii (`ConversationEngine`) | |
| 10 | 80/20 i Moje frazy (prywatne, testy izolacji) | |
| 11 | Mikrosesje 2/5/10 min + tryb audio-only | |
| 12 | Postępy i statystyki | |
| 13 | Treść 150–200 fraz B1/B2 (partiami do akceptacji), opcjonalne STT, sprzątanie | |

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

## Kryteria ukończenia Etapu 2
`typecheck`, `npm test`, `build` zielone; `eslint` bez pogorszenia względem stanu bazowego; 0 podatności w zależnościach produkcyjnych; brak sekretów w repozytorium; dokumentacja w repozytorium.

## Przed Etapem 3 — do uzgodnienia z właścicielem
- Dopisanie `ALLOWED_DB_HOSTS` (endpoint dev-2.0) i `ALLOWED_USER_IDS` do `.env.local` (robi właściciel).
- Decyzja o `pg_dump` (narzędzia v17+).
- Kontrola Restrictions w Clerk.

## Planowane porządki techniczne
Migracja `middleware.ts` → `proxy.ts`; ustawienie `turbopack.root`; naprawa 16 błędów ESLint przy przebudowie odpowiednich plików.
