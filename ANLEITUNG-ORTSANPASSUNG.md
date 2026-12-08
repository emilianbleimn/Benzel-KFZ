# Ortsanpassung der Startseite

Die Startseite kann sich an den Ort anpassen, aus dem ein Besucher kommt.
Wer über eine Anzeige für Heidelberg auf die Seite kommt, liest
„Ihr Kfz-Gutachter **für Heidelberg** und Umgebung" statt „in Plankstadt".

Das ist der entscheidende Punkt bei Google Ads: Jemand aus Heidelberg, der
„Plankstadt" liest, fühlt sich nicht gemeint und springt wieder ab.

## So wird der Ort bestimmt

In dieser Reihenfolge:

1. **`?ort=` in der Adresse** – exakt und sofort, ohne dass Daten das Gerät verlassen
2. **Google-Ads-Suchwort** (`?keyword=` oder `?utm_term=`) – der Ortsname wird im Text gesucht
3. **Automatisch über die IP-Adresse** – nur wenn 1 und 2 nichts ergeben

```
https://benzel-gutachten.de/?ort=heidelberg
https://benzel-gutachten.de/?keyword=kfz+gutachter+mannheim
https://benzel-gutachten.de/              ← erkennt den Ort selbst
```

Groß- und Kleinschreibung spielt keine Rolle, Umlaute dürfen auch umschrieben
werden (`bruehl` funktioniert genauso wie `brühl`).

## Die automatische Erkennung

Beim Aufruf der Startseite wird die ungefähre Position bei **ipwho.is**
abgefragt. Aus den zurückgemeldeten Koordinaten wählt der Browser selbst den
nächstgelegenen Ort aus der Liste – höchstens **25 km** entfernt.

Dass der Browser rechnet und nicht einfach den gemeldeten Stadtnamen übernimmt,
ist wichtig: Mobilfunkanbieter verorten eine IP-Adresse gern irgendwo in der
Region statt im Wohnort. Über die Entfernung kommt trotzdem ein sinnvoller Ort
heraus.

Außerhalb der 25 km, außerhalb Deutschlands, bei einem Fehler des Dienstes oder
wenn die Antwort länger als 2,2 Sekunden braucht, bleibt die Standardfassung mit
Plankstadt stehen. Es geht also nie etwas kaputt.

| Besucher sitzt in | Ergebnis |
|---|---|
| Heidelberg | für Heidelberg und Umgebung |
| Mannheim | für Mannheim und Umgebung |
| Karlsruhe (33 km) | Standardfassung Plankstadt |
| Frankfurt, Stuttgart, Ausland | Standardfassung Plankstadt |

**Datenschutz:** Für die Abfrage geht die IP-Adresse des Besuchers an ipwho.is.
Das steht in der Datenschutzerklärung unter „Regionale Anpassung der Startseite".
Es werden keine Cookies gesetzt und nichts auf dem Gerät gespeichert, deshalb
braucht es kein Einwilligungsbanner nach § 25 TDDDG. Wird ein Ort in der Adresse
mitgegeben, unterbleibt die Abfrage ganz – der Weg über die Anzeige ist also
auch datenschutzseitig der sauberere.

## Einsatz in Google Ads

Zwei Wege, beide funktionieren:

**Weg 1 – eine Anzeigengruppe je Ort (empfohlen).**
Für jeden Ort eine eigene Anzeigengruppe anlegen und als finale URL
`https://benzel-gutachten.de/?ort=heidelberg` eintragen. Volle Kontrolle,
nichts kann schiefgehen.

**Weg 2 – eine einzige Kampagne.**
Als finale URL `https://benzel-gutachten.de/?keyword={keyword}` eintragen.
Google setzt dort das Suchwort ein, und die Seite zieht sich den Ort heraus.
Weniger Pflege, dafür nur so gut wie die Suchwörter.

Der Ortsname muss in der Liste unten stehen. Steht er nicht drin, zeigt die
Seite ganz normal die Standardfassung mit Plankstadt – es geht also nie etwas
kaputt.

## Was sich ändert

| Stelle | Standard | Mit `?ort=heidelberg` |
|---|---|---|
| Über der Überschrift | Unabhängiger Kfz-Gutachter in Plankstadt | Unabhängiger Kfz-Gutachter für Heidelberg |
| Einleitung | … in Plankstadt und der ganzen Rhein-Neckar-Region | … in Heidelberg und Umgebung |
| Abschnitt Einsatzgebiet | Ihr Kfz-Gutachter in Plankstadt und Umgebung | Ihr Kfz-Gutachter für Heidelberg und Umgebung |
| Unterzeile dort | Wir kommen zu Ihnen – … | Wir kommen nach Heidelberg – … |
| Fließtext | (nichts) | zusätzlicher Satz „Auch in Heidelberg sind wir regelmäßig unterwegs." |
| Häufige Fragen | Das gilt für Plankstadt und die gesamte Umgebung. | Das gilt auch für Heidelberg und die gesamte Umgebung. |
| Ortsliste | alle grau | Heidelberg dunkel hervorgehoben |
| Reiter im Browser | Kfz-Gutachter Plankstadt · … | Kfz-Gutachter für Heidelberg · … |

Die Büroadresse im Fließtext, im Impressum und in der Fußzeile bleibt immer
Plankstadt. Alles andere wäre irreführende Werbung – die Seite behauptet nie,
es gäbe ein Büro vor Ort, sondern nur, dass dort gearbeitet wird.

## Unterstützte Orte

Plankstadt · Schwetzingen · Oftersheim · Eppelheim · Heidelberg · Mannheim ·
Ketsch · Brühl · Hockenheim · Sandhausen · Leimen · Walldorf · Wiesloch ·
Speyer · Ludwigshafen · Weinheim · Schriesheim · Edingen-Neckarhausen ·
Hirschberg · Dossenheim · Nußloch · St. Leon-Rot · Reilingen · Altlußheim ·
Neulußheim · Hemsbach · Viernheim · Lampertheim · Worms · Frankenthal

Weitere Orte werden in `js/ort.js` ganz oben in der Liste `ORTE` ergänzt.

## Testmodus – ohne hinzufahren prüfen

Hängt man `?ortstest=` an die Adresse, zeigt die Seite unten einen Kasten mit
allem, was sie ermittelt hat: Quelle, Position, nächster Ort, Entfernung und
Ergebnis.

```
benzel-gutachten.de/?ortstest=1                 ← was erkennt die Seite bei mir?
benzel-gutachten.de/?ortstest=49.4094,8.6947    ← tu so, als säße ich in Heidelberg
benzel-gutachten.de/?ortstest=49.4893,8.4673    ← Mannheim
benzel-gutachten.de/?ortstest=49.3166,8.4336    ← Speyer
benzel-gutachten.de/?ortstest=49.657,8.994      ← Erbach im Odenwald (zu weit)
benzel-gutachten.de/?ortstest=1&ort=speyer      ← prüfen, dass keine IP-Abfrage läuft
```

Mit `?ortstest=1` läuft die echte Abfrage, nur eben mit Anzeige des Ergebnisses.
Gibt man stattdessen Koordinaten an, wird die Abfrage übersprungen und so getan,
als säße der Besucher dort – damit lässt sich jeder Ort vom Schreibtisch aus
prüfen.

Koordinaten eines beliebigen Orts bekommt man, indem man ihn bei Google Maps
lange antippt; sie erscheinen dann oben im Suchfeld.

Ohne `?ortstest=` in der Adresse erscheint der Kasten nicht. Normale Besucher
sehen ihn also nie.

## Warum der Weg über die Anzeige trotzdem besser ist

Die automatische Erkennung ist eingebaut, aber sie ist der zweitbeste Weg:

- Sie kostet eine Abfrage bei einem fremden Dienst und damit die Übermittlung
  der IP-Adresse. Mit `?ort=` passiert das nicht.
- Sie ist nur ungefähr. Bei Mobilfunk liegt die Ortung oft zig Kilometer daneben.
- Sie verrät nur, **wo** jemand ist, nicht **wonach** er gesucht hat. Das
  Suchwort aus der Anzeige ist die bessere Information.

Wenn Anzeigen laufen, sollte deshalb immer `?ort=` oder `{keyword}` in der
Ziel-URL stehen. Die automatische Erkennung ist für alle anderen Besucher da.

## Suchmaschinen

Die Seite trägt ein `canonical`-Kennzeichen auf
`https://benzel-gutachten.de/`. Google wertet deshalb immer die
Standardfassung ohne Ortsangabe und legt keine Doppel der Seite an.

## Technik

Alles steckt in `js/ort.js`. Im HTML tragen die betroffenen Stellen ein
Attribut `data-ort-vorlage` mit der Fassung für den Anzeigenfall; `{ORT}` wird
durch den Ortsnamen ersetzt. Ohne erkannten Ort bleibt der Text im HTML stehen.

Eingesetzt wird ausschließlich ein Name aus der Liste, nie der Text aus der
Adresszeile. Sonst könnte jemand über einen präparierten Link beliebigen Text
auf der Seite erscheinen lassen.
