# Specyfikacja produktu — Fluent Hero 2.0

Źródło wymagań: MASTER PROMPT i korekty właściciela. Metoda: [LEARNING_METHOD.md](LEARNING_METHOD.md).

## Opis
Prywatna aplikacja mobilna **PWA na Androida** do nauki swobodnego mówienia po angielsku (B1/B2). Przebudowa istniejącej aplikacji Next.js (nie pisanie od zera). Zachowujemy logowanie Clerk, bazę Neon, Drizzle, Tailwind, React/TypeScript.

## Moduły

### 1. Fiszki głosowe
Opis sytuacji • zdanie po polsku • samodzielna wypowiedź użytkownika po angielsku • przycisk **Pokaż odpowiedź** • naturalne zdanie angielskie • **automatyczny odsłuch** • alternatywne poprawne odpowiedzi • wyodrębniona konstrukcja językowa • powtórzenie w normalnym tempie lub 0.75× • samoocena **Umiem / Jeszcze nie** • zapis postępu konkretnej frazy.

### 2. Szybka reakcja
Znana konstrukcja lub słowo • nowa sytuacja • samodzielne budowanie zdania • opcjonalny, regulowany limit czasu (domyślnie 5 s, wyłączalny) • przykładowa odpowiedź po zakończeniu.

### 3. Symulacja rozmowy
Realistyczne scenariusze • pytania rozmówcy odczytywane na głos • swobodna wypowiedź użytkownika • w pierwszej wersji przygotowane dialogi • dynamiczne rozmowy AI w późniejszym etapie • informacja zwrotna po rozmowie. Rozmówca: znajomy, klient, przełożony, kelner itd.

### 4. Wyrażanie opinii
Tematy do dyskusji • samodzielne wypowiedzi **30–120 s** • konstrukcje pomocnicze do argumentowania • ćwiczenie uzasadniania opinii, przykładów i kontrargumentów • docelowo dyskusja z rozmówcą AI.

### 5. Tryb audio-only
Polski lektor • regulowana przerwa na odpowiedź • angielski lektor • przerwa na głośne powtórzenie • automatyczne przejście dalej • sesje 2–5 minut • **sprawdzenie ograniczeń działania PWA na Androidzie**.

### 6. Moje frazy
Dodawanie własnych zdań • edytowanie • wybór kategorii • oznaczanie przydatnych konstrukcji • dodawanie fraz do powtórek • **import i eksport** treści • **stabilne identyfikatory fraz**. Frazy prywatne — niedostępne dla innych użytkowników.

### 7. Inteligentne powtórki
Trudne frazy wracają podczas bieżącej sesji • indywidualna historia każdej frazy • kolejne powtórki wg stopnia opanowania • harmonogram początkowy **1, 3, 7, 14, 30 dni**, dostosowywany do faktycznych wyników.

## Wymagania utrwalone w Etapie 3 (2026-12-26)
- Podział nowych fraz **70% priorytety / 30% reszta** jako domyślna, **konfigurowalna** wartość.
- **25–30 konstrukcji rdzeniowych**; propozycja w [CONTENT_PLAN.md](CONTENT_PLAN.md).
- MVP: **minimum 5 scenariuszy rozmów i 5 tematów opinii**.
- Trudna fraza wraca **po ok. 3–5 kartach**, z zabezpieczeniem przed zapętleniem.
- Własne frazy można **archiwizować**.
- **Import i eksport JSON/CSV z walidacją.**
- Mikrofon **opcjonalny, domyślnie wyłączony**.
- Bez dostępnego głosu TTS naukę można **kontynuować tekstowo**.
- Audio-only: **pauza, zatrzymanie i regulacja przerw**.
- **Brak fałszywego pomiaru czasu mówienia.**
- **Stabilne identyfikatory i zachowanie historii.**

## Personalizacja i cele
Wybór **trzech obszarów życia** (80/20), zmienialny • dzienny cel domyślnie 10–15 min • domyślnie ~10 nowych fraz dziennie • sesje 2/5/10 min • wybór akcentu en-US / en-GB.

## Treść
Poziom B1/B2, naturalny codzienny angielski, konstrukcje wielokrotnego użytku. Docelowo 150–200 fraz (struktura i kategorie uzgadniane **przed** pisaniem treści). Import własnych list słownictwa; rozważenie wykorzystania istniejącej bazy słownictwa projektu.

## Głos
- Web Speech API do syntezy mowy; wybór dostępnego głosu polskiego i angielskiego; regulacja szybkości.
- Rozpoznawanie mowy **opcjonalne**; mikrofon **nie** może być obowiązkowy; transkrypcja nie jest miarą jakości wymowy ani sensu.
- Uwzględnione ograniczenia Chrome i Androida.
- Zewnętrzne AI dopiero później; **bez płatnych API bez zgody**; **bez kluczy API w kodzie frontendowym**.

## Design i UX
Mobile-first • nowoczesny, minimalistyczny, profesjonalny wygląd • **ciemny motyw** • duża typografia • wygodna obsługa jedną ręką • duże przyciski • brak dziecięcej gamifikacji • interfejs po polsku • **dolna nawigacja: Start, Moje frazy, Postępy, Ustawienia** • z ekranu głównego szybki start treningu • minimum zbędnych kliknięć.

## Statystyki
Czas treningu • czas faktycznego mówienia (jeśli możliwy do zmierzenia; inaczej „niemierzony”) • liczba przećwiczonych fraz • liczba opanowanych fraz • frazy wymagające powtórek • stopień opanowania konstrukcji • postępy w wybranych obszarach • historia sesji • synchronizacja z istniejącym kontem użytkownika. Statystyki mierzą naukę i mówienie, nie wirtualne punkty.

## Elementy do zachowania
Architektura Next.js (o ile audyt nie wykazał istotnego problemu) • React i TypeScript • Tailwind • logowanie Clerk • baza Neon • Drizzle • konta użytkowników • wszystkie dotychczasowe dane i postępy • przydatne komponenty • przydatne treści edukacyjne.

## Elementy do stopniowego wycofania (z interfejsu)
Serduszka • sklep • ranking • niepotrzebne punkty XP • blokowanie lekcji • nadmierna gamifikacja • pasywne dopasowywanie kafelków • wymuszanie jednej dosłownie identycznej odpowiedzi.
**Wycofanie z interfejsu nie oznacza usuwania danych z bazy** (XP, serca i historia zostają).

## Wymagania niefunkcjonalne
- Prywatna aplikacja: dostęp tylko dla wskazanych kont (`ALLOWED_USER_IDS`; w produkcji domyślnie odmowa).
- Autoryzacja operacji serwerowych i weryfikacja dostępu użytkownika do jego danych (`userId` z serwera).
- Zapisy atomowe i odporne na powtórne wysłanie; kompatybilność istniejących danych.
- PWA: cache tylko statycznego shellu; nigdy danych prywatnych ani Server Actions. Weryfikacja: Chrome DevTools **i** prawdziwy Android.
- Testy kluczowych mechanizmów.

## Poza zakresem (na teraz)
Ranking, sklep, kary i serca, płatne AI, ocena wymowy, wielu użytkowników.
