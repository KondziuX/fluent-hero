# CLAUDE.md — zasady pracy nad Fluent Hero 2.0

Prywatna aplikacja PWA (Android) do nauki **swobodnego mówienia po angielsku** (B1/B2), oparta na 6 filarach metody Piotra Kruka. Dokumenty: [docs/LEARNING_METHOD.md](docs/LEARNING_METHOD.md), [docs/PRODUCT_SPEC.md](docs/PRODUCT_SPEC.md), [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/AUDIT.md](docs/AUDIT.md), [docs/PLAN.md](docs/PLAN.md), [docs/CONTENT_PLAN.md](docs/CONTENT_PLAN.md), [docs/DRIZZLE_BASELINE_PLAN.md](docs/DRIZZLE_BASELINE_PLAN.md), [CHANGELOG.md](CHANGELOG.md).

Wznowienie pracy w nowej sesji: [docs/WZNOWIENIE.md](docs/WZNOWIENIE.md). Aktualny status i otwarte kwestie bezpieczeństwa: [docs/PLAN.md](docs/PLAN.md).

**Standard dla nowych modułów:** Clean Code, testy Vitest dla logiki, `typecheck` + `npm test` + `eslint` bez nowych uwag (nowy plik = 0 uwag). Wyjątek: stary kod z listy w PLAN.md.

Komunikacja z właścicielem: **po polsku**. Interfejs aplikacji: po polsku.

## Zasady stałe (nie do negocjacji)

### Dane i baza
- Praca **wyłącznie na gałęzi Neon `dev-2.0`**. Nigdy nie łącz się z bazą produkcyjną ani z gałęzią `backup-…` (zamrożona).
- Przed każdą operacją na bazie sprawdź efektywny host (bez wypisywania hasła). Straż środowiska (`db/guard.ts`, `lib/db-guard.ts`) odmawia pracy, gdy endpoint nie jest na liście `ALLOWED_DB_HOSTS`.
- **Nie uruchamiaj** `db:push`, `db:seed`, migracji ani skryptów `db/*.ts` bez wyraźnej zgody właściciela.
- Nie usuwaj danych historycznych (`user_progress`, `lesson_progress`, `challenge_progress`…). Nie resetuj postępów, nie zmieniaj identyfikatorów kont. Stare wiersze osieroconego konta zostają jako historia.
- Nowy system oceny mówienia startuje **od zera** — nie oznaczaj fraz jako opanowanych na podstawie starych wyników lekcji.

- Nie uruchamiaj aplikacji połączonej z bazą produkcyjną bez zgody właściciela. Podczas audytu nie łączyć się z produkcją.
- Przed każdą migracją danych: kopia zapasowa i odseparowane środowisko testowe (próba na dev-2.0, produkcja dopiero po zgodzie).
- Wycofanie funkcji z interfejsu (serca, sklep, ranking, XP, blokady) **nie** oznacza usunięcia danych z bazy.
- Kompatybilność istniejących danych ma pierwszeństwo; nie przepisuj całej aplikacji bez uzasadnienia.

### Sekrety
- Nie wypisuj, nie loguj i nie zapisuj w dokumentach: kluczy, haseł, tokenów, pełnych adresów bazy, identyfikatorów użytkowników.
- Nie commituj plików z kluczami. `.env*` jest w `.gitignore` (poza `.env.example` — same nazwy zmiennych).
- Nie modyfikuj `.env.local` (edytuje go właściciel) i nie usuwaj katalogu `.clerk/`.
- Żadnych kluczy płatnych API po stronie przeglądarki. Płatne AI tylko za zgodą właściciela, klucz wyłącznie na serwerze.

### Git i wdrożenia
- Gałąź robocza: `feature/fluent-hero-2`. Repozytorium jest **publiczne** (świadoma decyzja właściciela, 2026-12-31).
- **Automatyczny push** (zgoda właściciela, 2026-12-31): po każdym zakończonym i poprawnie przetestowanym etapie wykonaj lokalny commit i push. Wyłącznie `git push origin feature/fluent-hero-2`.
- **Przed każdym pushem** sprawdź: (1) aktywną gałąź, (2) zakres publikowanych zmian (`git diff --stat origin/feature/fluent-hero-2..HEAD`), (3) historię nieopublikowanych commitów, także stany pośrednie, (4) brak sekretów i prywatnych danych (klucze, hasła, adresy i hosty bazy, ID użytkowników, adresy e-mail w plikach i ścieżki z nazwą konta systemowego).
- **Zakazane:** push na `main` i inne gałęzie, force push, wypychanie tagów, automatyczny deploy, publikacja sekretów.
- **Zatrzymaj się** i zgłoś właścicielowi w razie konfliktu (odrzucony push), wykrycia sekretu lub nieoczekiwanej integracji (workflow, wdrożenie, status CI).
- Jedna operacja git na wywołanie; przed commitem sprawdź gałąź i listę plików w poczekalni (`git diff --cached --name-status`). Przy błędzie przerwij.
- Każdy logiczny krok = osobny lokalny commit. Commity kończą się linią `Co-Authored-By`.
- Nie nadpisuj niezacommitowanych zmian. Nie ruszaj plików w katalogu nadrzędnym `Fluent-Hero\` (ma własny `package.json`/`node_modules`).

### Zależności
- Bez `npm audit fix --force`. Bez nowych wersji głównych (major) bez zgody. Aktualizacje tylko wg zatwierdzonego planu, każda jako osobny commit.

### Uruchamianie lokalne
- `npm run dev` (= `next dev -H localhost`) z katalogu `fluent-hero`, adres **`http://localhost:3000`** (nie `127.0.0.1`).
- Nie wystawiaj serwera poza localhost. Zatrzymuj tylko procesy, które sam uruchomiłeś.

### Service worker / PWA
- Cache wyłącznie statycznego shellu (ikony, fonty, `/_next/static`, strona offline). **Nigdy** HTML stron zalogowanych, żądań POST/Server Actions, `/api/*` ani danych użytkownika.
- PWA weryfikuj w Chrome DevTools (Application, Lighthouse) **oraz** na prawdziwym telefonie z Androidem.

## Komendy

| Komenda | Działanie |
|---|---|
| `npm run dev` | serwer deweloperski (tylko localhost) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest (testy jednostkowe, bez bazy) |
| `npm run lint` | `eslint .` (stan bazowy: 24 problemy, w tym 7 błędów, w starym kodzie — do sprzątania) |
| `npm run build` | build produkcyjny (tylko z `DATABASE_URL` → dev-2.0) |

## Clean Code i architektura (z MASTER PROMPTU)
- Czytelne nazewnictwo; logika biznesowa **oddzielona** od interfejsu; zasada pojedynczej odpowiedzialności.
- Bez rozbudowanych komponentów odpowiedzialnych za wiele rzeczy; bez zbędnego powielania kodu.
- Bez nadmiernie skomplikowanych abstrakcji; bez niepotrzebnych zależności.
- Typowanie TypeScript; obsługa błędów; poprawna autoryzacja operacji serwerowych; weryfikacja dostępu użytkownika do jego danych.
- Testy kluczowych mechanizmów; zachowana kompatybilność istniejących danych.

## Konwencje kodu
- TypeScript strict; bez `any` w nowym kodzie. Walidacja wejścia (Zod) na granicach: akcje serwerowe, zmienne środowiskowe.
- `userId` zawsze z `auth()` po stronie serwera, nigdy z klienta. Serwer sam wylicza wyniki (nie ufamy wartościom z klienta).
- Logika w czystych funkcjach (`lib/*`) z testami Vitest; komponenty cienkie.
- Mobile-first, ciemny motyw, polski interfejs. Brak serc, sklepu, rankingu, XP i blokowania lekcji.
- **Dokumentacja jest aktualizowana wraz z rozwojem projektu** (każdy etap: `PLAN.md` status, `CHANGELOG.md` wpis).

## Metoda nauki — skrót obowiązujący przy każdej decyzji produktowej
Cel: swobodne mówienie i wyrażanie własnych myśli (nie samo zapamiętywanie zdań). Obowiązkowe są **wszystkie 6 filarów** (mówienie od pierwszego dnia, 80/20, transfer, kontekst i emocje, mikronawyki/audio, akceptacja błędów) oraz **7-krokowa pętla** (poznanie → własne zdanie → odsłuch i powtórzenie → nowy kontekst → spontaniczna reakcja → rozmowa → inteligentne powtórki). Szczegóły: [docs/LEARNING_METHOD.md](docs/LEARNING_METHOD.md). Nie dopisuj wymagań z głowy — źródłem jest MASTER PROMPT i korekty właściciela.
- Nie rozpoczynaj przebudowy funkcjonalnej bez zatwierdzenia bieżącego etapu — patrz [docs/PLAN.md](docs/PLAN.md).

## Ważne uwagi o środowisku
- Next.js 16: `middleware.ts` jest przestarzały (nazwa `proxy.ts`) — migracja zaplanowana jako osobny krok. Przed pisaniem kodu zajrzyj do `node_modules/next/dist/docs/` (patrz `AGENTS.md`).
- Clerk: instancja Development (klucze testowe). Własny proxy Next dla `-H 127.0.0.1` zawiesza się (HTTP 500 po ~30 s) — dlatego `-H localhost`.
