import { createAlbicHouseContent } from "../../../../../../modules/albic-house-pages/albic-house-content.mjs";

// Herangezogene Originale und redaktionelle Entscheidungen stehen in source-manifest.json.
export const HOUSE_CONTENT = createAlbicHouseContent("sept-daire", {
  "summary": "Die Daire waren eine bürgerliche Sept aus Tulachinis. Sie lebten von Handwerk, Vorratshandel und Viehhaltung und standen unter Clan Mac Tuirseach. Im Krieg von 1720 und seinen Folgen verlor die Sept alle Angehörigen bis auf Lorcán, der später außerhalb der albischen Fürstentümer nach einem neuen Herrn suchte.",
  "sections": [
    {
      "title": "Leben in Tulachinis",
      "paragraphs": [
        "Die Sept Daire lebte in den Hügeln von Tír na Droma. Handwerk, Vorratshandel und Viehhaltung sicherten den Lebensunterhalt. Aoife, Lorcáns Mutter, war Weberin und Kräutersammlerin. Seine Schwester Muireann arbeitete als Töpferin."
      ]
    },
    {
      "title": "Krieg und letzter Überlebender",
      "paragraphs": [
        "Die Daire standen unter den Mac Tuirseach. Donnchadh und weitere Männer der Sept dienten als Tiarna-Krieger in deren Aufgebot. Der Krieg von 1720 und seine unmittelbaren Folgen kosteten bis 1723 fast die gesamte Familie das Leben. Lorcán überlebte als Einziger. Er diente später Clan Dal’Leite und verließ nach seiner Entlassung die albischen Fürstentümer."
      ]
    }
  ],
  "figures": [
    {
      "id": "lorcan-daire",
      "role": "Letzter Überlebender",
      "description": "Lorcán überlebte den Krieg und diente später dem Clan Dal’Leite."
    }
  ]
});
