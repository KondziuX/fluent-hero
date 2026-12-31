# Wznowienie pracy w nowej sesji Claude Code

Stan (2026-12-31): **Etapy 4, 6, 8 i 9 zaimplementowane; Etap 7 częściowo** (fiszki bez trwałego zapisu i SRS). 3B (baseline) i Etap 5 odłożone przez właściciela. Etap 10A (priorytety) zaimplementowany; 10B (Moje frazy) nierozpoczęty. Szczegółowy status: [PLAN.md](PLAN.md).

## 1. Przygotowanie (PowerShell)
```powershell
cd E:\Kondzio\Projekty\Fluent-Hero\fluent-hero
```
```powershell
git branch --show-current
```
Ma być: `feature/fluent-hero-2`. Następnie:
```powershell
git status --short
```
Ma być puste (poza ewentualnym `AGENTS.md`, jeśli Next go zmieni). Sesję Claude Code otwórz **w katalogu `fluent-hero`** (nie w nadrzędnym).

Jeśli chcesz uruchomić aplikację: `npm run dev`, adres `http://localhost:3000`. Przedtem zatrzymaj stare serwery (Ctrl+C).

## 2. Czego uzupełnić w `.env.local` (robi właściciel; nie wklejaj wartości do czatu)
- `ALLOWED_DB_HOSTS` — endpoint gałęzi dev-2.0 (pierwszy człon hosta `ep-…`).
- `ALLOWED_USER_IDS` — ID Twojego obecnego konta Clerk.
Nazwy zmiennych: `.env.example`.

## 3. Pliki dokumentacji — czytaj w tej kolejności
1. [../CLAUDE.md](../CLAUDE.md) — zasady stałe (bezpieczeństwo, git, baza, Clean Code, komendy).
2. [PLAN.md](PLAN.md) — etapy, dokładny stan, otwarte kwestie bezpieczeństwa, standard dla nowych modułów.
3. [LEARNING_METHOD.md](LEARNING_METHOD.md) — 6 filarów i 7-krokowa pętla (nadrzędna specyfikacja edukacyjna).
4. [PRODUCT_SPEC.md](PRODUCT_SPEC.md) — moduły, UX, głos, statystyki.
5. [ARCHITECTURE.md](ARCHITECTURE.md) — stos, baza, straż środowiska, planowany model danych.
6. [AUDIT.md](AUDIT.md) — audyt, wersje, przyczyna usterki dev, liczniki bazowe.
7. [../CHANGELOG.md](../CHANGELOG.md) — historia zmian.
Dodatkowo `AGENTS.md` (reguły Next generowane automatycznie — przed kodem zajrzyj do `node_modules/next/dist/docs/`).

## 4. Prompt startowy do wklejenia w nowej sesji
```text
Kontynuujemy przebudowę Fluent Hero 2.0 w E:\Kondzio\Projekty\Fluent-Hero\fluent-hero (gałąź feature/fluent-hero-2). Komunikuj się po polsku.

Najpierw przeczytaj w tej kolejności: CLAUDE.md, docs/PLAN.md, docs/LEARNING_METHOD.md, docs/PRODUCT_SPEC.md, docs/ARCHITECTURE.md, docs/AUDIT.md, CHANGELOG.md, docs/WZNOWIENIE.md oraz pamięć projektu. Nie dopisuj wymagań z głowy — jeśli czegoś brakuje, zgłoś lukę.

Przeczytaj też docs/CONTENT_PLAN.md i docs/DRIZZLE_BASELINE_PLAN.md. Sprawdź aktywną gałąź i git status (bez wypisywania sekretów).

Obowiązują wszystkie zasady z CLAUDE.md: tylko dev-2.0, po przetestowanym etapie commit i push wyłącznie na origin/feature/fluent-hero-2 po kontroli sekretów (bez main i force push), bez wdrożeń, bez migracji/db:push/db:seed bez mojej zgody, bez npm audit fix --force, nie ruszać .clerk i .env.local, nie ujawniać sekretów. Nowe moduły: Clean Code, testy Vitest, lint bez nowych uwag.

Nie rozpoczynaj Etapu 5 ani baseline bez mojej zgody.
```

## 5. Kontrola przed pierwszą operacją na bazie
Przy każdym kroku dotykającym bazy: sprawdź efektywny host `DATABASE_URL` (tylko pierwszy człon, bez hasła). Straż środowiska (`db/guard.ts`) odmówi pracy, gdy host nie jest na `ALLOWED_DB_HOSTS`. Baseline Drizzle (Etap 3) i wszystko, co zapisuje do bazy, wymaga Twojej wyraźnej zgody.
