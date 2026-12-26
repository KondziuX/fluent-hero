# Metoda nauki — sześć filarów i pętla nauki

Źródło: MASTER PROMPT (metoda Piotra Kruka, inspirowana podejściem z nauki języka przez Roberta Lewandowskiego) oraz korekty właściciela z etapu planowania. To **nadrzędna specyfikacja edukacyjna** projektu.

## Cel nadrzędny
**Swobodne mówienie, dyskutowanie i wyrażanie własnych myśli.** Właściciel zna angielskie słownictwo, ale ma trudności ze spontanicznym budowaniem zdań, dyskutowaniem, wyrażaniem opinii i prowadzeniem naturalnych rozmów. Aplikacja **nie** jest kolejną aplikacją typu Duolingo i **nie** może być tylko aplikacją do zapamiętywania pełnych zdań. Fiszka jest *wejściem* do pętli nauki, nie celem.

Wszystkie sześć filarów jest **obowiązkowe**. Personalizacja 80/20, transfer słownictwa, szybka reakcja, symulacje rozmów, wyrażanie opinii i mikrosesje głosowe są wdrażane **wcześnie (w MVP)**; podstawowa praktyka rozmów nie jest odkładana na koniec projektu.

## Filar 1 — Mówienie od pierwszego dnia
- Podstawową jednostką nauki jest pełne zdanie, fraza lub gotowa konstrukcja językowa. **Bez klasycznych fiszek z pojedynczymi słowami.**
- Użytkownik najpierw **sam** wypowiada zdanie po angielsku, potem odsłuchuje naturalną wersję i powtarza ją na głos.
- Ćwiczenia mają **automatyzować konstrukcje** językowe. Kierunek podstawowych fiszek: **polski → angielski**.
- Cel: reagować bez tłumaczenia każdego słowa w głowie.

## Filar 2 — Zasada 80/20
- Użytkownik wybiera **trzy najważniejsze obszary** swojego życia; aplikacja priorytetyzuje związane z nimi treści. Priorytety można zmieniać.
- Bez narzucania przypadkowych kategorii i nieprzydatnego słownictwa. Preferowane konstrukcje często używane na co dzień.
- Użytkownik może samodzielnie dodawać własne frazy.
- Początkowe kategorie (propozycja do uzgodnienia): wyrażanie opinii i argumentowanie • small talk i codzienne rozmowy • praca, biznes i e-commerce • podróże i wakacje • restauracje i zakupy • relacje i emocje • technologia i zainteresowania • rozwiązywanie problemów • opowiadanie historii • rozmowy telefoniczne.

## Filar 3 — Transfer posiadanej wiedzy
- Wykorzystywanie słownictwa, które użytkownik już zna; zadania wymagające samodzielnego użycia znanego słowa w pełnym zdaniu.
- Jedna konstrukcja w wielu różnych sytuacjach.
- **Szybkie reagowanie:** domyślny czas na rozpoczęcie wypowiedzi 5 s; limit **regulowany i możliwy do wyłączenia**.
- Rozważyć wykorzystanie istniejącej bazy słownictwa z projektu; umożliwić **import własnych list słownictwa**.

## Filar 4 — Kontekst i emocje
- Każda fraza ma praktyczny **kontekst sytuacyjny**; scenariusze z życia codziennego i zawodowego.
- Symulacje rozmów (role-play): rozmówca jako znajomy, klient, przełożony, kelner lub inna osoba.
- Użytkownik odpowiada **własnymi słowami**; nie ograniczamy go do jednej dosłownie zgodnej odpowiedzi.
- Ćwiczone umiejętności: zadawanie pytań, podtrzymywanie rozmowy, wyjaśnianie, argumentowanie, reagowanie na odmienne opinie.

## Filar 5 — Mikronawyki i immersja
- Domyślny dzienny cel **10–15 minut**; domyślnie około **10 nowych fraz dziennie**.
- Krótkie sesje 2, 5 lub 10 minut.
- **Tryb audio-only:** czyta zdanie po polsku → daje czas na odpowiedź → czyta wersję angielską → daje czas na powtórzenie; następna karta może uruchamiać się automatycznie. Ćwiczenie bez ciągłego patrzenia w ekran.
- Statystyki mierzą naukę i praktykę mówienia, **nie** wirtualne punkty. Rozróżniamy **czas sesji** od **faktycznego czasu mówienia**. Nie obiecujemy dokładnego pomiaru mówienia bez mechanizmu rejestracji aktywności głosowej (do tego czasu: „niemierzony”).

## Filar 6 — Akceptacja błędów
- Najważniejsze jest skuteczne przekazanie myśli. **Nie przerywamy** wypowiedzi z powodu błędu gramatycznego; pozwalamy dokończyć. **Bez kar za drobne błędy, bez żyć i serduszek.**
- Najpierw ocena **zrozumiałości** komunikatu — tylko jeśli dostępna technologia pozwala na wiarygodną ocenę; następnie propozycja **naturalniejszej wersji**.
- Gramatyka wyjaśniana w kontekście praktycznych zdań. Akceptujemy różne poprawne sposoby przekazania tej samej myśli.

## Pętla nauki (7 kroków) — powtarzana dla każdej konstrukcji
Jednostką pętli jest **konstrukcja** (np. „I'd rather … than …”, „What do you mean by …?”); zdania są jej przykładami.

1. **Poznanie** praktycznej konstrukcji językowej (kontekst + 2–3 przykłady z innych sytuacji).
2. **Samodzielne wypowiedzenie** pełnego zdania (PL → EN, zanim zobaczysz odpowiedź).
3. **Odsłuch i głośne powtórzenie** (en-US/en-GB, tempo normalne lub 0.75×).
4. **Ta sama konstrukcja w nowym kontekście** (transfer).
5. **Spontaniczna reakcja** na pytanie (szybka reakcja, ~5 s, regulowane/wyłączalne).
6. **Wykorzystanie konstrukcji w rozmowie** (role-play / opinia 30–120 s).
7. **Inteligentne powtórki** (1 / 3 / 7 / 14 / 30 dni, dopasowane do wyników; trudne frazy wracają w bieżącej sesji).

**Trudne frazy w sesji:** wracają po ok. 3–5 kartach, z limitem powrotów, żeby sesja się nie zapętliła. **Mikrofon** jest opcjonalny i domyślnie wyłączony; bez głosu TTS naukę można prowadzić tekstowo. Konstrukcje rdzeniowe (25–30) i przykładowe pętle: [CONTENT_PLAN.md](CONTENT_PLAN.md).

## Zasady oceny i technologii mowy
- W MVP: **samoocena** („Umiem / Jeszcze nie”) + wzorcowe i alternatywne odpowiedzi.
- Rozpoznawanie mowy (STT) jest **opcjonalne**; **mikrofon nie może być obowiązkowy**. Transkrypcja **nie jest** wiarygodnym pomiarem jakości wymowy. Proste porównanie tekstów **nie może** być przedstawiane jako inteligentna ocena sensu wypowiedzi.
- Uwzględniamy ograniczenia Chrome i Androida (głosy, tryb audio przy zgaszonym ekranie, Wake Lock).
- **Bez płatnych API AI na starcie** i bez zgody właściciela; klucze nigdy w kodzie frontendowym. Pierwsze rozmowy opierają się na przygotowanych scenariuszach i przykładowych odpowiedziach; dynamiczne rozmowy z AI dopiero później (interfejs `ConversationEngine`).

## Styl języka
Poziom B1/B2; naturalny, codzienny angielski; gotowe konstrukcje używane przez native speakerów; bez sztywnego, podręcznikowego stylu; wybór akcentu en-US lub en-GB; każda fraza ma kontekst i zastosowanie w praktyce; preferowane konstrukcje wielokrotnego użytku.

## Wymagania wobec każdej frazy
Stabilne ID • zdanie PL • naturalne zdanie EN • alternatywne poprawne odpowiedzi • kontekst sytuacyjny • konstrukcja językowa • kategoria • poziom B1/B2 • przykłady użycia konstrukcji w innych sytuacjach • powiązane ćwiczenia szybkiej reakcji lub rozmowy. Użytkownik może samodzielnie wybierać i dodawać frazy.

Docelowo **150–200 starannie opracowanych fraz B1/B2**. **Najpierw uzgadniamy strukturę i kategorie, dopiero potem piszemy treść.**

## Stare dane
Historyczne wyniki (stare lekcje, XP, serca) zostają w bazie nietknięte, ale **nie** oznaczamy na ich podstawie fraz jako opanowanych. Ocena umiejętności mówienia startuje **od zera** i niezależnie. Właściciel potwierdził: nie przenosimy starych postępów na nowe konto; nowa nauka zaczyna się od zera.
