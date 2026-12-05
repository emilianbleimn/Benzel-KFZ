# Ortsanpassung der Startseite

Die Startseite kann sich an den Ort anpassen, aus dem ein Besucher kommt.
Wer über eine Anzeige für Heidelberg auf die Seite kommt, liest
„Ihr Kfz-Gutachter **für Heidelberg** und Umgebung" statt „in Plankstadt".

Das ist der entscheidende Punkt bei Google Ads: Jemand aus Heidelberg, der
„Plankstadt" liest, fühlt sich nicht gemeint und springt wieder ab.

## So wird der Ort übergeben

Der Ort steht hinten an der Adresse:

```
https://benzel-gutachten.de/?ort=heidelberg
https://benzel-gutachten.de/?ort=mannheim
https://benzel-gutachten.de/?ort=ludwigshafen
```

Groß- und Kleinschreibung spielt keine Rolle, Umlaute dürfen auch umschrieben
werden (`bruehl` funktioniert genauso wie `brühl`).

Alternativ wird das Google-Ads-Suchwort durchsucht. Enthält
`?keyword=` oder `?utm_term=` einen bekannten Ort, reicht das:

```
https://benzel-gutachten.de/?keyword=kfz+gutachter+mannheim
```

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

## Warum kein automatisches Erkennen über die IP-Adresse

Technisch ginge das, es wäre hier aber die schlechtere Lösung:

- Eine IP-Abfrage schickt die IP-Adresse des Besuchers an einen fremden
  Dienstleister. Das ist nach DSGVO einwilligungspflichtig und würde ein
  Cookie-Banner nötig machen. Die Seite kommt bisher ohne aus, und das ist ein
  Vorteil, den man nicht leichtfertig aufgeben sollte.
- Die Standortabfrage des Browsers zeigt ein Berechtigungsfenster. Das kostet
  mehr Besucher, als die Anpassung einbringt.
- IP-Ortung ist bei Mobilfunk ohnehin oft um zig Kilometer daneben. Das
  Suchwort aus der Anzeige sagt viel genauer, wofür sich jemand interessiert.

Über die Anzeige weiß man den Ort bereits – man muss ihn nur durchreichen.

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
