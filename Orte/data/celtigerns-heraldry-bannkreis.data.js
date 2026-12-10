(function () {
  "use strict";

  // Public descriptions and pin IDs follow the Celtigerns Wacht map.
  const records = {
    morddyn: {
      pin: "mmfmw85m7mh8",
      parentage: { liege: "Myrddin Draig" },
      structure: {
        gewerbe: "Magie, Handel und Handwerk",
        regierungstyp: "Ritterliche Lehensverwaltung",
        herrschaft: "Lehenswart Rhys Penwyn",
        "bekannte familien": "Haus Penwyn"
      },
      sections: {
        introduction: ["Morddyn ist eine kleine Hafensiedlung an Gwendolyns Ufer und ein Rückzugsort des Magiers Myrddin Draig."],
        background: ["Haus Penwyn führt die örtliche Lehensverwaltung. Rhys Penwyn ist als Lehenswart verzeichnet."],
        economy: ["Neben den Magierläden gibt es kleinere Handwerksbetriebe. An Myrddins persönlichem Dock liegt sein Schiff."]
      }
    },
    lycath: {
      pin: "mmgycnkhdtf6",
      sections: {
        introduction: ["Lycath ist die Ruine einer antiken Festung der Crannath in Llamreis Ankunft."],
        background: ["Die Festung diente der Verteidigung der Region. Von ihr sind alte Fundamente erhalten."]
      }
    },
    conbryn: {
      pin: "mmgycqipt10j",
      sections: {
        introduction: ["Conbryn ist die Ruine eines antiken Vorpostens der Crannath in Llamreis Ankunft."],
        background: ["Ein Wachturm sicherte den Vorposten. Heute sind Fundamente und einzelne Überreste auszumachen."]
      }
    },
    brawneth: {
      pin: "mmgycs3rmf9r",
      sections: {
        introduction: ["Brawneth ist eine ehemalige Siedlung der Crannath. Geblieben sind die alten Fundamente."],
        background: ["Die Ruinenpforte untersucht die Stätte. Nach der Ortsüberlieferung könnte Brawneth einst vom Bergbau gelebt haben."]
      }
    },
    "nyth-conraich": {
      pin: "mmgydbr92x5d",
      sections: {
        introduction: ["Nyth-Conraich liegt hoch im Gebirge über einem Tal. Die Crannath errichteten die Stadt als Bastion zur Verteidigung des Südens."],
        background: ["Das Grafenhaus Draig unternahm mehrere Wiederaufbauversuche. Heute untersucht die Ruinenpforte die Überreste."]
      }
    }
  };

  const id = window.ORTE_CONFIG?.registryEntry?.id || "";
  const record = records[id];
  if (!record) throw new Error(`Keine Bannkreisakte für "${id}" gefunden.`);
  const { pin, ...data } = record;
  window.ORT_DATA = window.ALERIA_CELTIGERNS_PLACES.createBannkreisRecordData(id, pin, data);
})();
