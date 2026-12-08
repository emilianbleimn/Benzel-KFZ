/* Ortsanpassung der Startseite.

   Kommt ein Besucher über eine Anzeige für einen bestimmten Ort oder aus einem
   Ort in der Nähe, soll die Seite diesen Ort nennen statt immer nur Plankstadt –
   jemand aus Heidelberg fühlt sich sonst nicht angesprochen.

   Der Ort wird in dieser Reihenfolge bestimmt:

   1. ?ort=heidelberg in der Adresse            – exakt, sofort, ohne Datenabfluss
   2. ?keyword= / ?utm_term= (Google-Ads-Suchwort) – Ortsname im Text gesucht
   3. Automatisch über die IP-Adresse            – nur wenn 1 und 2 nichts ergeben

   Schritt 3 fragt die ungefähre Position bei ipwho.is ab und wählt daraus den
   nächstgelegenen Ort aus der Liste unten, höchstens 40 km entfernt. Die
   Umrechnung von Koordinaten auf einen Ort passiert hier im Browser – deshalb
   funktioniert es auch, wenn der Mobilfunkanbieter die IP irgendwo im
   Rhein-Neckar-Raum verortet statt genau im Wohnort.

   Datenschutz: Für Schritt 3 wird die IP-Adresse des Besuchers an ipwho.is
   übermittelt. Das steht so in der Datenschutzerklärung. Es werden keine Daten
   auf dem Gerät gespeichert – kein Cookie, kein localStorage. Schlägt die
   Abfrage fehl oder dauert sie zu lange, bleibt die Standardfassung stehen.

   Sicherheit: Angezeigt wird ausschließlich ein Ort aus der Liste unten,
   niemals Text aus der Adresszeile oder aus der Antwort des Dienstes. Sonst
   könnte ein präparierter Link beliebigen Text auf der Seite erscheinen lassen. */

(function () {
  "use strict";

  /* Orte, für die die Seite angepasst werden darf.
     [Anzeigename, Breitengrad, Längengrad, ...Schreibvarianten] */
  var ORTE = [
    ["Plankstadt",           49.3927, 8.5930],
    ["Schwetzingen",         49.3833, 8.5735],
    ["Oftersheim",           49.3696, 8.5830],
    ["Eppelheim",            49.4019, 8.6284],
    ["Heidelberg",           49.4094, 8.6947],
    ["Mannheim",             49.4893, 8.4673],
    ["Ketsch",               49.3675, 8.5237],
    ["Brühl",                49.3954, 8.5340, "bruehl", "bruhl"],
    ["Hockenheim",           49.3189, 8.5475],
    ["Sandhausen",           49.3424, 8.6595],
    ["Leimen",               49.3491, 8.6910],
    ["Walldorf",             49.2950, 8.6390],
    ["Wiesloch",             49.2979, 8.7152],
    ["Speyer",               49.3166, 8.4336],
    ["Ludwigshafen",         49.4704, 8.4382, "ludwigshafen am rhein"],
    ["Weinheim",             49.5462, 8.6717],
    ["Schriesheim",          49.4772, 8.6960],
    ["Edingen-Neckarhausen", 49.4572, 8.6054, "edingen", "neckarhausen"],
    ["Hirschberg",           49.5060, 8.6595, "hirschberg an der bergstrasse"],
    ["Dossenheim",           49.4492, 8.6732],
    ["Nußloch",              49.3229, 8.6959, "nussloch"],
    ["St. Leon-Rot",         49.2671, 8.6143, "st leon rot", "sankt leon rot", "leon rot"],
    ["Reilingen",            49.2946, 8.5739],
    ["Altlußheim",           49.3005, 8.4982, "altlussheim"],
    ["Neulußheim",           49.2937, 8.5221, "neulussheim"],
    ["Hemsbach",             49.5920, 8.6460],
    ["Viernheim",            49.5401, 8.5785],
    ["Lampertheim",          49.6239, 8.4093],
    ["Worms",                49.6303, 8.3621],
    ["Frankenthal",          49.5353, 8.3541]
  ];

  /* Weiter entfernt als das wird nicht mehr angepasst – dann ist die
     allgemeine Fassung ehrlicher als ein Ort, der nicht passt. 25 km ist ein
     Kompromiss: Die Ortung über die IP-Adresse ist ohnehin nur stadtgenau,
     und niemand aus Karlsruhe soll „für St. Leon-Rot" lesen. */
  var MAX_KM = 25;

  /* Länger als das warten wir nicht auf den Dienst. Die Lade-Vorschau der Seite
     läuft rund 2,7 Sekunden; was danach käme, würde dem Besucher vor der Nase
     umspringen. */
  var ZEITLIMIT_MS = 2200;

  var DIENST = "https://ipwho.is/?fields=latitude,longitude,country_code,success";

  /* Kleinschreibung, Umlaute auflösen, Sonderzeichen zu Leerzeichen.
     Damit passen "Brühl", "bruehl" und "BRUEHL" auf denselben Eintrag. */
  function vereinfachen(text) {
    return String(text)
      .toLowerCase()
      .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue")
      .replace(/ß/g, "ss")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }

  var tabelle = {};
  ORTE.forEach(function (zeile) {
    var anzeige = zeile[0];
    tabelle[vereinfachen(anzeige)] = anzeige;
    zeile.slice(3).forEach(function (variante) {
      tabelle[vereinfachen(variante)] = anzeige;
    });
  });

  function parameter(name) {
    var treffer = new RegExp("[?&]" + name + "=([^&#]*)").exec(window.location.search);
    if (!treffer) return "";
    try {
      return decodeURIComponent(treffer[1].replace(/\+/g, " "));
    } catch (e) {
      return "";
    }
  }

  /* Genauer Treffer, z. B. ?ort=heidelberg */
  function ortAusParameter(wert) {
    var schluessel = vereinfachen(wert);
    return schluessel && tabelle[schluessel] ? tabelle[schluessel] : "";
  }

  /* Treffer irgendwo im Text, z. B. ?keyword=kfz gutachter heidelberg.
     Längere Namen zuerst prüfen, damit "Edingen-Neckarhausen" nicht an
     "Edingen" hängen bleibt. */
  function ortAusText(wert) {
    var text = " " + vereinfachen(wert) + " ";
    if (text.length < 3) return "";
    var schluessel = Object.keys(tabelle).sort(function (a, b) {
      return b.length - a.length;
    });
    for (var i = 0; i < schluessel.length; i++) {
      if (text.indexOf(" " + schluessel[i] + " ") !== -1) return tabelle[schluessel[i]];
    }
    return "";
  }

  /* Entfernung zweier Punkte auf der Erdkugel in Kilometern (Haversine) */
  function entfernungKm(breiteA, laengeA, breiteB, laengeB) {
    var bogen = Math.PI / 180, erdradius = 6371;
    var dBreite = (breiteB - breiteA) * bogen;
    var dLaenge = (laengeB - laengeA) * bogen;
    var a = Math.sin(dBreite / 2) * Math.sin(dBreite / 2) +
            Math.cos(breiteA * bogen) * Math.cos(breiteB * bogen) *
            Math.sin(dLaenge / 2) * Math.sin(dLaenge / 2);
    return erdradius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function naechsterOrt(breite, laenge) {
    var name = "", km = Infinity;
    for (var i = 0; i < ORTE.length; i++) {
      var d = entfernungKm(breite, laenge, ORTE[i][1], ORTE[i][2]);
      if (d < km) { km = d; name = ORTE[i][0]; }
    }
    return { name: name, km: km, treffer: km <= MAX_KM ? name : "" };
  }

  /* ---------- Testmodus ----------
     Mit ?ortstest=1 zeigt die Seite unten einen Kasten mit allem, was sie
     ermittelt hat. Mit ?ortstest=49.41,8.69 wird die IP-Abfrage übersprungen
     und so getan, als säße der Besucher an diesen Koordinaten – damit lässt
     sich jeder Ort prüfen, ohne hinzufahren. */
  function testKoordinaten(wert) {
    var teile = String(wert).split(",");
    if (teile.length !== 2) return null;
    var breite = parseFloat(teile[0]), laenge = parseFloat(teile[1]);
    if (!isFinite(breite) || !isFinite(laenge)) return null;
    if (breite < -90 || breite > 90 || laenge < -180 || laenge > 180) return null;
    return { breite: breite, laenge: laenge };
  }

  function testKasten(zeilen) {
    var kasten = document.createElement("div");
    kasten.className = "ortstest";
    var titel = document.createElement("strong");
    titel.textContent = "Testmodus Ortserkennung";
    kasten.appendChild(titel);
    zeilen.forEach(function (zeile) {
      var p = document.createElement("p");
      var b = document.createElement("b");
      b.textContent = zeile[0] + ": ";
      p.appendChild(b);
      p.appendChild(document.createTextNode(String(zeile[1])));
      kasten.appendChild(p);
    });
    var weg = document.createElement("button");
    weg.type = "button";
    weg.className = "ortstest__zu";
    weg.textContent = "schließen";
    weg.addEventListener("click", function () { kasten.remove(); });
    kasten.appendChild(weg);
    document.body.appendChild(kasten);
  }

  function anwenden(ort) {
    var felder = document.querySelectorAll("[data-ort-vorlage]");
    for (var i = 0; i < felder.length; i++) {
      felder[i].textContent = felder[i].getAttribute("data-ort-vorlage").replace(/\{ORT\}/g, ort);
    }

    var eintraege = document.querySelectorAll(".orte li");
    for (var k = 0; k < eintraege.length; k++) {
      if (eintraege[k].textContent.trim() === ort) {
        eintraege[k].className = "ist-aktiv";
        break;
      }
    }

    var titel = document.querySelector("[data-ort-titel]");
    if (titel) {
      document.title = titel.getAttribute("data-ort-titel").replace(/\{ORT\}/g, ort);
    }

    document.documentElement.setAttribute("data-ort", ort);
  }

  /* Automatische Erkennung. Läuft nur, wenn kein Ort in der Adresse steht.
     bericht() wird im Testmodus mit dem Zwischenstand aufgerufen. */
  function automatisch(bericht) {
    if (!window.fetch || !window.AbortController) {
      if (bericht) bericht(["Browser", "kann kein fetch – Standardfassung"]);
      return;
    }

    var abbruch = new AbortController();
    var uhr = setTimeout(function () { abbruch.abort(); }, ZEITLIMIT_MS);

    fetch(DIENST, {
      signal: abbruch.signal,
      referrerPolicy: "no-referrer",
      cache: "no-store"
    })
      .then(function (antwort) { return antwort.ok ? antwort.json() : null; })
      .then(function (daten) {
        clearTimeout(uhr);
        if (!daten || daten.success === false) {
          if (bericht) bericht(["Dienst", "keine brauchbare Antwort – Standardfassung"]);
          return;
        }
        /* Außerhalb Deutschlands gar nicht erst suchen */
        if (daten.country_code && daten.country_code !== "DE") {
          if (bericht) bericht(["Land", String(daten.country_code) + " – nicht Deutschland, Standardfassung"]);
          return;
        }
        var breite = parseFloat(daten.latitude), laenge = parseFloat(daten.longitude);
        if (!isFinite(breite) || !isFinite(laenge)) {
          if (bericht) bericht(["Dienst", "keine Koordinaten – Standardfassung"]);
          return;
        }
        auswerten(breite, laenge, "IP-Abfrage bei ipwho.is", bericht);
      })
      .catch(function () {
        clearTimeout(uhr);
        if (bericht) bericht(["Dienst", "nicht erreichbar oder zu langsam – Standardfassung"]);
      });
  }

  function auswerten(breite, laenge, quelle, bericht) {
    var naechster = naechsterOrt(breite, laenge);
    if (naechster.treffer) anwenden(naechster.treffer);
    if (bericht) {
      bericht(
        ["Quelle", quelle],
        ["Position", breite.toFixed(4) + ", " + laenge.toFixed(4)],
        ["Nächster Ort", naechster.name + " (" + naechster.km.toFixed(1) + " km)"],
        ["Grenze", MAX_KM + " km"],
        ["Ergebnis", naechster.treffer
          ? "angepasst auf " + naechster.treffer
          : "zu weit entfernt – Standardfassung Plankstadt"]
      );
    }
  }

  function start() {
    var test = parameter("ortstest");
    var zeilen = [];
    var bericht = test ? function () {
      for (var i = 0; i < arguments.length; i++) zeilen.push(arguments[i]);
      testKasten(zeilen.splice(0, zeilen.length));
    } : null;

    var ort = ortAusParameter(parameter("ort"))
      || ortAusText(parameter("keyword"))
      || ortAusText(parameter("utm_term"));

    if (ort) {
      anwenden(ort);
      if (bericht) bericht(["Quelle", "Ort aus der Adresse"],
                           ["Ergebnis", "angepasst auf " + ort],
                           ["IP-Abfrage", "findet nicht statt"]);
      return;
    }

    /* Testkoordinaten statt echter IP-Abfrage */
    var punkt = test ? testKoordinaten(test) : null;
    if (punkt) {
      auswerten(punkt.breite, punkt.laenge, "Testkoordinaten aus der Adresse", bericht);
      return;
    }

    automatisch(bericht);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
