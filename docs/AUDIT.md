# Audyt projektu (stan z 2026-12-20)

Dokument bez sekretów: nie zawiera kluczy, haseł, adresów bazy ani identyfikatorów użytkowników.

## 1. Zależności i bezpieczeństwo

| Pakiet | Przed | Po |
|---|---|---|
| `@clerk/nextjs` | 6.36.7 | 6.39.12 |
| `next` / `eslint-config-next` | 16.1.1 | 16.5.3 (wersje przypięte) |
| `drizzle-orm` | 0.45.1 | 0.45.4 |
| `drizzle-kit` | 0.31.8 (tylko katalog nadrzędny) | 0.31.11 (devDependency projektu) |
| `zod` | 4.3.5 | 4.6.7 |
| `dotenv`, `tsx` | tylko w katalogu nadrzędnym | devDependencies projektu |
| `vitest` | — | 4.1.12 (Vitest 5 wymaga `@types/node` ≥ 22) |

**`npm audit`:** 24 podatności (4 krytyczne, 15 wysokich, 4 umiarkowane, 1 niska) → **4 umiarkowane**. W zależnościach produkcyjnych: **0**.
Pozostałe 4: łańcuch `drizzle-kit → @esbuild-kit/* → esbuild` (serwer deweloperski esbuild, tylko narzędzia dev). Proponowana przez npm „naprawa” to degradacja drizzle-kit do 0.18.1 (zmiana major w dół) — **świadomie nie zastosowana**. Nie używamy `npm audit fix --force`.

## 2. Znaleziska w kodzie (stary system)

| Obszar | Problem | Plan |
|---|---|---|
| `actions/*` | Serwer ufa wartościom z klienta (XP, liczniki); XP może być przyznawane wielokrotnie; nieatomowe `refillHearts`/`reduceHearts` | Nowe akcje: Zod, serwer wylicza wynik, idempotencja (Etap 7) |
| `data/flashcards.ts` | Treść na stałe w kodzie (~30 fraz, ID `G1-01`…) | Migracja do bazy z `legacy_id` (Etap 5) |
| `app/lesson/[lessonId]/page.tsx` | Twarde ID lekcji powiązane z serialami w bazie | Zastąpione modelem fraz/konstrukcji |
| `components/mobile-nav.tsx` | Link do nieistniejącego `/reviews` (404) | Usunięty 2026-12-23; nowa nawigacja w Etapie 4 |
| `dialog-lesson.tsx` (402 linie) | Duży komponent, dosłowne dopasowanie odpowiedzi, kolory szesnastkowe w jasnym motywie | Przebudowa na ciemny motyw i samoocenę |
| `lib/auth.ts` | Administrator po e-mailu | Do przeglądu przy przebudowie |
| `db/clear-old-progress.ts` i inne `db/*.ts` | Destrukcyjne skrypty jednorazowe | **Nie uruchamiać**; chronione strażą bazy (odmowa bez `ALLOWED_DB_HOSTS`) |
| `middleware.ts` | W Next 16 przestarzały (→ `proxy.ts`) | Osobny krok |
| Repozytorium | `dev.log` był śledzony; brak `.env.example`, testów, PWA | Naprawione/zaplanowane (Etap 2/4) |
| `npm run lint` | `next lint` usunięty w Next 16 | Skrypt zmieniony na `eslint .` |

**ESLint (stan bazowy):** 36 problemów (16 błędów, 20 ostrzeżeń) — istniejące, nietknięte w Etapie 2 poza przypadkami zmienianymi razem z przebudową.

## 3. Uruchamianie lokalne — przyczyna usterki
Z `next dev -H 127.0.0.1` wewnętrzny rewrite middleware Clerk jest proxowany przez Next pod `http://localhost:PORT` i kończy się `socket hang up (ECONNRESET)` — każde żądanie zwraca 500 po ~30 s. `NODE_OPTIONS=--dns-result-order=ipv4first` nie pomaga. **Rozwiązanie:** `next dev -H localhost` (nasłuch tylko na pętli zwrotnej `::1`, bez dostępu z sieci LAN). Domyślne `next dev` (0.0.0.0) wystawia serwer w sieci lokalnej — unikać.
Typowe pomyłki: uruchamianie z katalogu nadrzędnego (`E:\Kondzio\Projekty\Fluent-Hero`) zamiast `fluent-hero`; pozostały proces blokujący port 3000 (`EADDRINUSE`).

## 4. Clerk i dane
- Instancja Clerk jest teraz **przejęta (claimed) Development**; stare konto z 5 ukończonymi lekcjami zostało świadomie usunięte przez właściciela. Jego wiersze w `user_progress`/`lesson_progress` zostają jako **osierocona historia** (celowo, bez przypisywania do nowego konta).
- Wniosek: nowa nauka startuje od zera, bez przenoszenia postępów.
- Do sprawdzenia przez właściciela: *Restrictions* w Clerk (allowlist / wyłączenie rejestracji).

## 5. Baza (dev-2.0) — wartości bazowe liczników
challenge_options 92 • challenge_progress 0 • challenges 23 • courses 1 • lesson_progress 5 • lessons 7 • units 1 • user_progress 2. Po każdej migracji liczniki starych tabel muszą być **identyczne**.

## 6. Otwarte punkty
Kopia katalogu `.clerk`, klucze w menedżerze haseł, decyzja o `pg_dump` (wymaga narzędzi v17+), kontrola Restrictions w Clerk, ewentualne porównanie liczników z produkcją w panelu Neon.
