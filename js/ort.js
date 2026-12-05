/* Ortsanpassung der Startseite.

   Kommt ein Besucher über eine Anzeige für einen bestimmten Ort, soll die Seite
   diesen Ort nennen statt immer nur Plankstadt – jemand aus Heidelberg fühlt
   sich sonst nicht angesprochen.

   Der Ort kommt über die Adresse der Seite:
     benzel-gutachten.de/?ort=heidelberg
   Alternativ wird auch das Google-Ads-Suchwort durchsucht (?keyword= oder
   ?utm_term=), damit eine einzige Kampagne mit {keyword} genügt.

   Bewusst KEINE Standortabfrage über IP-Adresse oder Geolocation:
   - Eine IP-Abfrage würde die IP des Besuchers an einen fremden Dienst schicken.
     Das wäre nach DSGVO einwilligungspflichtig und würde ein Cookie-Banner
     nötig machen. Die Seite kommt bisher ohne aus.
   - Die Geolocation-Abfrage des Browsers zeigt ein Berechtigungsfenster. Das
     kostet mehr Besucher, als die Anpassung je einbringt.

   Ohne erkannten Ort bleibt jeder Text exakt so stehen, wie er im HTML steht.

   Sicherheit: Es wird ausschließlich ein Ort aus der Liste unten eingesetzt,
   niemals der Text aus der Adresszeile. Sonst könnte jemand über einen
   präparierten Link beliebigen Text auf der Seite erscheinen lassen. */

(function () {
  "use strict";

  /* Orte, für die die Seite angepasst werden darf. Der erste Eintrag je Zeile
     ist die Schreibweise, die angezeigt wird; danach folgen Schreibvarianten. */
  var ORTE = [
    ["Plankstadt"],
    ["Schwetzingen"],
    ["Oftersheim"],
    ["Eppelheim"],
    ["Heidelberg"],
    ["Mannheim"],
    ["Ketsch"],
    ["Brühl", "bruehl", "bruhl"],
    ["Hockenheim"],
    ["Sandhausen"],
    ["Leimen"],
    ["Walldorf"],
    ["Wiesloch"],
    ["Speyer"],
    ["Ludwigshafen", "ludwigshafen am rhein"],
    ["Weinheim"],
    ["Schriesheim"],
    ["Edingen-Neckarhausen", "edingen", "neckarhausen"],
    ["Hirschberg"],
    ["Dossenheim"],
    ["Nußloch", "nussloch"],
    ["St. Leon-Rot", "st leon rot", "sankt leon rot", "leon rot"],
    ["Reilingen"],
    ["Altlußheim", "altlussheim"],
    ["Neulußheim", "neulussheim"],
    ["Hemsbach"],
    ["Viernheim"],
    ["Lampertheim"],
    ["Worms"],
    ["Frankenthal"]
  ];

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

  /* Suchtabelle aufbauen: vereinfachte Schreibweise -> Anzeigename */
  var tabelle = {};
  ORTE.forEach(function (zeile) {
    var anzeige = zeile[0];
    zeile.forEach(function (variante) {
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

  function ortErmitteln() {
    return ortAusParameter(parameter("ort"))
      || ortAusText(parameter("keyword"))
      || ortAusText(parameter("utm_term"));
  }

  function anwenden(ort) {
    /* Textbausteine austauschen. Im HTML steht die Vorlage als Attribut,
       der sichtbare Text bleibt die Fassung ohne Anzeige. */
    var felder = document.querySelectorAll("[data-ort-vorlage]");
    for (var i = 0; i < felder.length; i++) {
      felder[i].textContent = felder[i].getAttribute("data-ort-vorlage").replace(/\{ORT\}/g, ort);
    }

    /* Den passenden Ort in der Ortsliste hervorheben */
    var eintraege = document.querySelectorAll(".orte li");
    for (var k = 0; k < eintraege.length; k++) {
      if (eintraege[k].textContent.trim() === ort) {
        eintraege[k].className = "ist-aktiv";
        break;
      }
    }

    /* Auch der Reiter im Browser nennt den Ort */
    var titel = document.querySelector("[data-ort-titel]");
    if (titel) {
      document.title = titel.getAttribute("data-ort-titel").replace(/\{ORT\}/g, ort);
    }

    document.documentElement.setAttribute("data-ort", ort);
  }

  function start() {
    var ort = ortErmitteln();
    if (ort) anwenden(ort);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
