# Klangwerk · Tonkosmos mit Luna

Entdecken. Spielen. Komponieren.

Interne iPad-Testversion 0.9. Die Astronautenkatze Luna begrüßt die Kinder, wenn sie das Raumschiff antippen. Sechs Planeten führen in die vier Instrumentenfamilien, die Musikschule und das Studio. Die Leiste unten öffnet die Instrumentenauswahl, Duett, Orchester, Klanggeschichten und den persönlichen Pass.

## Auf dem iPad

1. Die persönliche HTTPS-Vorschau in Safari öffnen. Mila und Leni sind frei änderbare Beispielprofile. Über den Avatar ein Profil wählen oder anlegen.
2. Ton einschalten, zuerst eine Taste antippen und die Lautstärke am iPad einstellen. Für den Nachtmodus den Mond wählen.
3. Über das Teilen-Menü **Zum Home-Bildschirm** wählen. Dann die App über das neue Symbol öffnen. Safari und installierte Web-Apps können getrennte Speicher verwenden.
4. In der installierten App über das Zahnrad **Alles herunterladen** wählen. Erst nach der Meldung **Offline bereit** und einem erfolgreichen Neustart im Flugmodus ist die lokale Kopie praktisch geprüft. Der Download umfasst rund 20 MiB. Ein temporärer Vorschaulink kann erneut eine Anmeldung verlangen oder ablaufen.
5. Die Stimme nutzt eine vom Browser als lokal gekennzeichnete deutsche Sprachsynthese. Diese ist geräteabhängig und getrennt vom Offlinepaket zu prüfen. Bei fehlender Stimme stehen Texte und Bilder zur Verfügung.

## Ausprobieren

- Über den blauen Klavierplaneten Klavier wählen, Akkorde markieren, die Taste länger halten und den Ausklang mit dem Ohr verfolgen. Die Notenanzeige im freien Spiel zeigt die Tonhöhe der zuletzt gespielten Taste.
- Bei den Saiten über mehrere Saiten streichen, offene Saiten und Akkorde vergleichen oder das Griffbrett öffnen. Bei Bläsern sind Tonknöpfe und ein vereinfachtes Griffmodell wählbar.
- In der Musikschule zwischen drei Stufen wechseln. Ein ganzes Lied richtig nachspielen, damit es im Liederbuch erscheint. Das Spiel prüft die Tonfolge ohne Zeitdruck. Die Geschichten lassen sich durch passende Instrumentenklänge weitererzählen.
- Im Studio zuerst den vorbereiteten Sternentanz anhören. Links auf eine Spur tippen, Ton wählen und Felder setzen. **Aufnahme** erfasst die auf dem Instrument der Spur gespielten Töne. **Stopp** beendet die Aufnahme. Raster rundet neue Anschläge auf Achtelschritte. In Teil A und Teil B unabhängig arbeiten und die Abfolge für Wiedergabe und Export auswählen. Beim Verkürzen des Rasters entfallen spätere Schritte. Zurück nimmt Änderungen zurück.
- Die Projektdatei bleibt bearbeitbar. WAV ist eine gerenderte Monoaufnahme. Das Teilen-Menü steht nur zur Verfügung, wenn der Browser Dateifreigabe unterstützt.

## Datensicherung

Einstellungen, Fortschritt und Studioereignisse bleiben pro Profil im Browser. Es gibt keine Konten, Cloud-Synchronisierung oder Telemetrie. Regelmäßig im Elternbereich **Alle Profile sichern** wählen. Beim Wechsel der Adresse oder von Safari zur installierten App die JSON-Datei nach Bestätigung importieren. Ein Import ersetzt alle dort vorhandenen Profile. Einzelne Stücke lassen sich separat importieren. iPadOS kann lokale Daten entfernen. Bei Speicherwarnungen vor dem Schließen sichern.

## Entwicklung

Für die Laufzeit reichen statische Dateien. Zum Entwickeln Node.js 24 und Python 3 verwenden.

```sh
npm ci
npm run typecheck
npm run lint
npm test
npm run build
python3 -m http.server 3000 --directory dist
```

Danach http://localhost:3000/ aufrufen. Direktes Öffnen von index.html als Datei unterstützt weder ES-Module noch den Service Worker zuverlässig. Für Änderungen den Build wiederholen und alte App-Tabs schließen. Für Tests mit dem iPad ist HTTPS erforderlich.

## GitHub Pages

Die Testversion liegt auf dem Branch [main](https://github.com/Voxxxyn/klangwerk-codex). Der Workflow prüft Pushes und Pull Requests. Die öffentliche Bereitstellung wird manuell gestartet.

1. In den [Pages-Einstellungen](https://github.com/Voxxxyn/klangwerk-codex/settings/pages) bei Source **GitHub Actions** wählen.
2. Unter [Actions → Klangwerk](https://github.com/Voxxxyn/klangwerk-codex/actions/workflows/pages.yml) auf **Run workflow** klicken. Auf main die Option **Öffentliche Pages-Bereitstellung freigegeben** aktivieren und den Lauf starten.
3. Sobald deploy grün ist, [Klangwerk auf GitHub Pages](https://voxxxyn.github.io/klangwerk-codex/) in Safari öffnen. Profile bei Bedarf per Sicherung übertragen. Die Offline-Dateien auf dieser Adresse neu laden.

[Funktionsstand](STATUS.md) · [Architektur](ARCHITECTURE.md) · [Tests](TESTING.md) · [Weiterentwicklung](ROADMAP.md) · [Änderungen](CHANGELOG.md) · [Lizenzen](ASSET_LICENSES.md)
