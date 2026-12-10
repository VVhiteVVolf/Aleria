(function () {
  "use strict";

  const catalog = window.ALERIA_CELTIGERNS_PLACES;
  const placeId = "twr-traethlan";
  const emblem = catalog.find(placeId).images["icon-png"];

  window.ORT_DATA = catalog.createBannkreisRecordData(placeId, "mmgyc853ydp3", {
    parentage: { region: "Llamreis Ankunft", liege: "Haus Draig" },
    structure: {
      herrschaft: "Haus Cymrath O’Traethlan",
      "vorherrschender adel": "Haus Cymrath O’Traethlan"
    },
    presentation: {
      motto: "",
      images: {
        "icon-png": {
          src: emblem,
          alt: "Ortswappen von Tŵr Traethlan",
          href: "/Karten/karte.html?map=cenyr-celtigerns-wacht&pin=mmgyc853ydp3"
        }
      }
    },
    sections: {
      introduction: [
        "Tŵr Traethlan liegt auf einer kleinen Insel vor Gwynthor. Hier liegt der Sitz des Hauses Cymrath O’Traethlan, das Aldo Falveri begründete."
      ],
      background: [
        "Der Wachtturm sollte die Küste sichern. Die ältere Grafschaftskarte überliefert seine Zerstörung im Krieg. Der heutige bauliche Zustand ist offen."
      ]
    }
  });
})();
