# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
- **Agentur/Admin** (Benjamin, Localimpact/TapTell): betreut viele Funnels für mehrere Kunden, will täglich auf einen Blick sehen, was überall reinkommt und wo etwas zu tun ist.
- **Betriebsinhaber** kleiner und mittlerer Betriebe (Handwerk, Gastronomie, Hotellerie, Handel, Dienstleistung): ein bis fünf Funnels, wenig Zeit, oft am Handy zwischen zwei Terminen.
Beide sind gleich wichtig; die Dashboard-Startseite passt sich der Rolle an.

## Product Purpose
TapTell ist ein SaaS für mobile Funnels: Konfiguratoren, Anfrage-, Feedback-, Bewerbungs-, Termin- und Gewinnspiel-Funnels sowie Montageberichte. Kunden und Mitarbeiter füllen sie in Sekunden am Handy aus; der Betrieb bekommt vollständige, sortierte Daten statt Zettel, Rückrufe und starrer Formulare. Erfolg heißt: mehr und bessere Eingänge, schneller bearbeitet.

## Positioning
Funnels, die sich wie eine App anfühlen und sehr schnell laden, kombiniert mit einem Dashboard, in dem alle Eingänge eines Betriebs zusammenlaufen (Anfragen, Feedback, Berichte, Bewerbungen), inklusive Herkunft pro Tisch, Filiale oder Code. Ursprung: die Online-Marketing-Agentur Localimpact, die sich auf Funnels spezialisiert hat. Vergleichsmaßstab beim Anspruch: Perspective.

## Operating Context
- Wichtigster Job beim Öffnen der Dashboard-Startseite: **neue Eingänge sehen** – was ist seit dem letzten Besuch reingekommen (Anfragen, Feedback, Kritik) und was muss jetzt passieren.
- Eingänge entstehen über Links, QR-Codes, NFC-Chips, Einbettung auf Kunden-Websites und Anzeigen; „Mehrere Codes“ ordnet sie Tischen, Filialen oder Aktionen zu.
- Statusablauf für Anfragen: neu → kontaktiert → Angebot → gewonnen/verloren.
- Admins arbeiten mit Kundenbereichen (Arbeitsbereich „Alle Kunden“ oder ein Kunde); Kunden sehen nur freigegebene Funnels.

## Capabilities and Constraints
- Bestehendes Dashboard: Vanilla-JS-Einzelseite (`src/app.js`, `src/app.css`, Build über `python3 src/build.py`), Supabase als Backend, Hosting auf Vercel; Demo-Modus lokal ohne Datenbank.
- Vorhandene Bereiche: Funnels, Kontakte, Analytics (inkl. „Nach Herkunft“), Kunden, Vorlagen, Einstellungen; Editor mit Live-Vorschau; Veröffentlichen mit Codes, Domains, Einbettung.
- Geplant/diskutiert, noch nicht gebaut: eigene Bereiche je Eingangsart (Anfragen, Feedback, Berichte, Bewerbungen), Gutscheine einlösen, KI-Zusammenfassungen.
- Texte kurz, konkret, per Du, keine Emojis in der Oberfläche.

## Brand Commitments
- Name TapTell, Wortmarke „TAPTELL“ (TAP fett), Bildlogo unter `assets/brand/taptell-logo.png`, Claim „Instant Data. Made Simple.“
- Farbverlauf der Marke: Violett → Magenta → Koralle → Apricot (#5b3df5, #a24bf2, #ff6f8e, #ffb35e).
- Bewegung nach den Emil-Kowalski-Regeln aus `CLAUDE.md` (kräftige Ease-out-Kurven, unter 300 ms, Druck-Feedback, reduzierte Bewegung respektieren).
- Dashboard-Stil (Entscheidung vom 01.12.2026): bewusst der Kategorie-Standard moderner SaaS-Dashboards, auf höchstem Niveau ausgeführt – keine experimentellen „Welten“. Referenzniveau: helle, ruhige Dashboards mit weißen Karten, feinen Rändern, Kennzahlen mit Icon-Kachel, Mini-Kurve und Trend, weichen Diagrammen, klaren Tabellen mit Status-Pillen (vom Nutzer gezeigte Beispiele „VitalHealth“ und „Wearfin“). Messlatte beim Anspruch: Perspective.

## Evidence on Hand
- Demo-Daten im Dashboard (Demo-Modus) und echte Vorlagen in `src/templates.js`.
- Case Studies und Kundenlogos auf taptell.de sind Platzhalter (als FIKTIV markiert); echte Kundenzahlen, Bewertungen und Preise liegen nicht vor und dürfen nicht erfunden werden.

## Product Principles
1. Eingänge zuerst: Was neu ist und Handlung braucht, steht vor Statistik und Verwaltung.
2. Vollständig statt halb: Jede Ansicht zeigt brauchbare Daten, keine leeren Zahlen.
3. Am Handy so gut wie am Desktop.
4. Hochwertig statt Baukasten: Details und Bewegung machen den Unterschied.
5. Datensparsam: EU-Server, keine unnötigen Fremddienste.
