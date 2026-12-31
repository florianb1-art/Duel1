# DUEL – Entwicklungsumgebung 0.3.0-dev5

Infrastructure Update; Freigabe und QA ausstehend. Stabile Root-Version unverändert.

## Build
Alle Ressourcen der Einstiegsdatei tragen den Cache-Parameter 030dev5. Bei jedem neuen Build muss dieser für alle Ressourcen aktualisiert werden. Der Parameter reduziert Cache-Konflikte, garantiert aber keine atomare Auslieferung. Alte Module bleiben vorerst erhalten; keine Löschung vor QA.

## Ladefolge und Zuständigkeiten
- style.css
- clock.js
- engine.js
- session.js
- ai.js
- controller.js
- characters.js
- presentation.js
- audio.js
- animations-030dev4a.js
- motion-030dev4.js
- app-030dev5.js

clock: pausierbare Zeitsteuerung; engine: Regeln und Zustand; session: Sitzungsvariablen; ai: Botentscheidungen auf eigener Hand und öffentlichen Informationen; controller: Zugsteuerung und Timer; characters: Charakterressourcen; presentation: Arena, Karten, Effekte und Eingabe; audio: Audio; animations: Bewegungssteuerung; motion: Frames; app: UI und Integration. Klassische Skripte mit gemeinsamem globalem Kontext; Reihenfolge beibehalten. CSS: Layout und eingebettete Ressourcen.

## Referenzen und Rückfall
- Root index.html zuletzt geändert in 50ebee3301a78878de34efa53e6f0e765b364985 (Versionsinhalt noch abzugleichen).
- dev4a: 6be7feae141434557422561947628a199b479adc.
- dev5: Arbeitsbranch development/0.3.0-dev5; kein Merge ohne Bx.
- Rückfall: dev-Dateien aus dev4a in einem neuen Branch wiederherstellen, Diff prüfen, Pull Request und Freigabe; kein Force-Push, Root index.html unverändert lassen. Vor Veröffentlichung vollständigen Dateistand und Browser prüfen.

## QA
Regeltests, Android, Versionsanzeigen, Karteninteraktion, Idle/Dash, Pause, Audio und Cache-Wechsel prüfen. Keine Testergebnisse behaupten, bevor sie vorliegen. Keine kostenpflichtigen Dienste oder neuen Abhängigkeiten.
