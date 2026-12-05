(function () {
  "use strict";

  const catalog = window.ALERIA_CELTIGERNS_PLACES;
  const placeId = "twr-traethlan";
  const emblem = catalog.find(placeId).images["icon-png"];

  window.ORT_DATA = catalog.createPlaceData(placeId, {
    parentage: { region: "Llamreis Ankunft" },
    features: { districts: false, noticeBoard: false, militaryView: false },
    presentation: {
      motto: "",
      images: {
        "icon-png": {
          src: emblem,
          alt: "Wappen des Hauses Cymrath O’Traethlan",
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
