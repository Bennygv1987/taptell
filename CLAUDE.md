# TapTell – Hinweise für Claude

TapTell ist ein SaaS für mobile Funnels (Konfiguratoren, Feedback, Leads) für kleine und mittelständische Betriebe. Ziel ist ein hochwertiges Produkt – kein generischer Baukasten-Look.

## Aufbau & Build

- Quellcode liegt in `src/` (`app/*.js`, `app.css`, `player.js`, `player.css`, `templates.js`). Das Dashboard ist auf `src/app/` verteilt: Der Build setzt die Dateien in Reihenfolge ihres Namens in einer gemeinsamen Funktion zusammen (keine Imports, alles teilt sich einen Namensraum; `90-ereignisse.js` startet die App und bleibt zuletzt).
- `app.html` (Dashboard fürs Hosting), `index.html` (lokale Kopie, gitignored), `f.html` und `api/_f-template.js` werden **erzeugt**: nach jeder Änderung in `src/` `python3 src/build.py` ausführen.
- Startseite taptell.de: Quelle ist nur `landing/index.html`. `landing/index-b.html` (Headline links, Grafik rechts) wird vom Build aus A plus `src/landing-b.css` erzeugt – nicht von Hand bearbeiten. Welche Variante live ist, wählt der Admin im Dashboard (Einstellungen → Startseite); ausgeliefert über `api/home.js`.
- Branchenseiten taptell.de/fuer/<branche> (`landing/fuer/*.html`) werden vom Build erzeugt – nie von Hand bearbeiten. Inhalte je Branche und gemeinsame Button-Texte: `src/branchen.json`; Aufbau aller Seiten: `src/branchen.py`; Zusatz-Stile: `src/landing-branche.css`; Skript: `landing/branche.js`; Demo-Funnels: `BRANCH_FB` in `src/templates.js`. Grundstile, Footer und Demo-Popup kommen aus `landing/index.html`, Änderungen dort gelten also auch auf allen Branchenseiten. Die Branchen-Links im Footer der Startseite füllt der Build zwischen `<!-- branchen:links -->`-Markern.
- Verkaufsseite taptell.de/leads-kaufen (Betriebe, die Leads kaufen wollen; der Marktplatz selbst ist /leads): `landing/leads-kaufen.html` wird vom Build aus `src/leadseite.py` und `src/landing-leads.css` erzeugt, nie von Hand bearbeiten. Skripte: `landing/branche.js` (Texte der Anfrage über `CFG.texte`) und `landing/leads-kaufen.js`. Nur versprechen, was der Marktplatz kann; Garantie-Werte stehen oben in `GAR` und müssen zu „Regeln“ passen.
- Funnel-Adressen (`/name`, `/f/name`) laufen über die Vercel Edge Function `api/f.js`: Sie liefert den Funnel samt Daten in einer CDN-gecachten Antwort und löst eingebettete Bilder als eigene Dateien heraus. `f.html` ist nur noch der Ersatzweg.
- Ladezeit-Regeln für jeden Funnel: Bilder im Player nur über `FP.ioImg` / `FP.io` ausgeben (Vercel-Bild-CDN), Bildern und Logos festen Platz geben (kein Layout-Sprung), keine blockierenden Fremd-Skripte oder -Schriften in `f.html`; Inter kommt aus `assets/fonts/`.
- Bilder liegen als eigene Dateien im Supabase-Speicher `media` (Name = Prüfsumme) und laufen über `taptell.de/m/<datei>` (Rewrite in `vercel.json`). Das Dashboard lädt eingebettete Bilder beim Speichern automatisch dorthin hoch (`liftImages` in `src/app/31-daten.js`); klappt das nicht, bleiben sie eingebettet.
- Gehostet lädt das Dashboard seinen Code aus `assets/app/a-<prüfsumme>.js` (vom Build erzeugt, alte Dateien löscht er). Den letzten Datenstand zeigt es sofort aus dem Browser-Speicher (IndexedDB) und lädt im Hintergrund frisch nach.
- Schriften nie direkt von Google laden: Google-Schriften laufen über den Proxy `api/gf.js` (`/gf/css2?…`), im Code immer über `FP.fontLink` / `FP.gf`. Nur auf localhost geht es direkt zu Google.
- Marktplatz „TapTell Leads“ (Beta, taptell.de/leads): eigene Seite, Quelle `src/markt/` (`markt.js`, `markt.css`), vom Build zu `leads.html` erzeugt. Daten nur über die Funktionen aus `supabase/leadmarkt.sql`; Kontaktdaten dürfen vor dem Kauf nie den Server verlassen, der Verkauf braucht eine Einwilligung zur Weitergabe. Im Dashboard gehört nur `src/app/35-marktplatz.js` dazu (Menüpunkt, Verkauf je Funnel, Zugang je Kunde). Demo mit Beispieldaten: `leads-demo.html` (nur lokal). Öffentliche Vorschau-Links: `taptell.de/leads/<link>`, nur über `market_preview` (ohne Kontaktdaten, nie Beispielleads); „Zugang anfragen“ und das Demo-Formular der Startseite landen im Funnel `demo-anfrage` (`supabase/demo-anfrage.sql`), den nicht löschen. Von Hand eingetragene Leads (`market_manual_save`) liegen im Entwurfs-Funnel `taptell-manuell` und laufen durch dieselbe Prüfung wie echte; auch den nicht löschen.
- TapTell Leads, Vertrauen und Handy: Garantie, Mitteilungen und SMS-Grenzen stellt der Admin unter „Regeln“ ein (`market_settings`); die Garantie-Bedingungen werden beim Kauf festgeschrieben. Mitteilungen laufen über `lead-notify` (Aktion `market`) und dieselbe Geräte-Tabelle wie das Dashboard, getrennt über `dash`/`markt`. Nummern bestätigt die Edge Function `phone-check` (Anbieter seven.io, Schlüssel nur als Supabase-Secret `SMS_API_KEY`; ohne Schlüssel läuft der Funnel wie bisher). Der Kauf-Regler braucht mindestens zwei Drittel Weg, das nicht lockern. Bilder je Branche: `PIC` in `markt.js`.
- Chat-Funnels (`settings.dialog`): eigener Funnel-Typ, wird nur über „Als Chat starten“ angelegt, bestehende Funnels nie umwandeln. Player: Block „Chat-Funnel“ in `src/player.js`, Editor: `src/app/23-chat.js`, Vorlagen `chat-*`, Einbau als Fenster: `data-mode="chat"` in `src/embed.runtime.js`. Freie Fragen beantwortet die Edge Function `chat-reply` (Grenzen in `supabase/chat.sql`) nur mit dem Wissen aus `settings.automation.chat`; das darf nie an Besucher oder in den HTML-Export gelangen.
- Lead ohne Login (taptell.de/lead#<schlüssel>): eigene Seite, Quelle `src/lead/`, vom Build zu `lead.html` erzeugt. Den Schlüssel legt `lead-notify` nur an, wenn im Funnel unter Automationen „Lead öffnen“ oder „Als gelesen markieren“ an ist (Standard: aus); die Datenbank kennt nur die Prüfsumme. Lesen und Ändern nur über `lead_link_get` / `lead_link_set` (`supabase/lead-link.sql`), nie Notizen, Werbe-Kennungen oder die Seitenadresse ausgeben; „Details“ und „Zeit pro Seite“ liefert `lead_link_details` schon ausgewertet. Links dürfen beim bloßen Abruf nichts ändern (Mail-Scanner). E-Mail-Format „Kartenansicht“ (`renderLeadCard` in `supabase/functions/_shared/automation-mail.mjs`) ist dieselbe Karte als Mail: Änderungen am Aussehen immer in beiden nachziehen. Das Gesicht liefert `api/avatar.js` als PNG (`/av/<nummer>.png`, gleiche Rechnung wie `boringAvatar`, nie den Namen in die Adresse), die Symbole liegen in `assets/mail/`. Deren Status-Buttons öffnen die Seite mit `.s-<status>` am Schlüssel. Testansicht: `/lead#demo`.
- Lokal testen: `python3 -m http.server 8080` im Root, dann `http://localhost:8080` (Demo-Modus, Login `admin@demo.de` / `demo`).

## Design

- Dashboard-Styles nur über die Tokens aus `DESIGN.md` / `:root` in `src/app.css` – keine festen Pixel- oder Hex-Werte.
- Texte kurz, konkret, per Du, keine Emojis in der Oberfläche.

## UI, Interaktion & Animation: Emil-Kowalski-Skills verwenden

Bei **jeder** Änderung an Dashboard oder Funnel-Player die Skills aus `.claude/skills/` anwenden – auch ohne ausdrückliche Aufforderung:

- `emil-design-eng` für Feinschliff von Komponenten und Interaktionen
- `review-animations` / `improve-animations` zum Prüfen und Verbessern von Bewegung
- `animate`, `choreograph`, `find-animation-opportunities`, `learn-taste` je nach Aufgabe

Kernregeln (Details in `.claude/skills/review-animations/STANDARDS.md`):

- Bewegungs-Tokens nutzen: `--ease-out`, `--ease-in-out`, `--ease-drawer` und die Dauern in `src/app.css` / `src/player.css`.
- UI-Bewegung unter 300 ms (Modals, Toasts, Schubladen ausgenommen), nie `ease-in`, nie `transition: all`, nie `scale(0)`.
- Druck-Feedback `transform: scale(.97)` auf `:active` für alles Klickbare.
- Hover-Bewegung nur in `@media (hover: hover) and (pointer: fine)`.
- Popover/Dropdowns wachsen aus ihrem Auslöser (`transform-origin`), Modals bleiben zentriert.
- `prefers-reduced-motion`: Bewegung durch sanfte Einblendung ersetzen, nicht komplett abschalten.
- Änderungen an der UI im Format der Skills berichten: Tabelle mit **Vorher | Nachher | Warum**.
- Bewerber: eigener Menüpunkt (`src/app/15-bewerber.js`) für Funnels mit Art „Bewerbungen“; erscheint nur, wenn es solche Funnels gibt, Kontakte zeigen sie nicht. Status nutzen dieselben Werte wie Leads (neu/kontaktiert/angebot/gewonnen/verloren = Neu/Telefonat/Probearbeit/Zusage/Absage), damit Mail-Buttons und Lead-Seite passen.
- Dateien aus Funnels (Upload-Feld): veröffentlicht lädt der Player sie über die Edge Function `lead-file` in den privaten Speicher `lead-files` (`supabase/lead-files.sql`, Ordner = Funnel-ID, max. 10 MB, PDF/Bilder/Word, 500 je Funnel und Tag); der Eingang bekommt nur den Pfad (`file`). Öffnen nur angemeldet über signierte Links (`openLeadFile`), nie öffentlich machen.
- Lead-Score in Kontakte (`src/app/12-leadscore.js`): gleiche Gewichte wie der Marktplatz-Score in `supabase/leadmarkt.sql` (Telefon 25, E-Mail 12, Name 8, Angaben 15, Sorgfalt 15, dazu Wert 15 bei Preisen); ändert sich einer, den anderen nachziehen. Status in Listen ist ein eigenes Menü (`stPick` / `stMenu`), keine Browser-Auswahl.
- Standort im Lead-Fenster (`src/app/14-standort.js`): Karte und Entfernung zum Kunden (Anschrift im Kunden). PLZ/Ort aus den Antworten gilt als angegeben, sonst ist der Ort aus `api/ort` geschätzt und bekommt den Hinweis. Kartendaten liegen selbst gehostet in `assets/geo/` (Quellen und Lizenzen in `QUELLE.txt`: GeoNames CC BY 4.0, BKG VG2500 dl-de/by-2-0), keine fremden Kartendienste; nur über `geoPlz` / `geoOrt` / `geoKreise` laden.
