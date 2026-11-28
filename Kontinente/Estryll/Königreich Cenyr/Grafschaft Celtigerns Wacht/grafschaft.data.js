(function () {
  "use strict";

  const familyTreePage = "/Stammbäume/Stammbaum.html";
  const housePage = "/Familien%20H%C3%A4user%20und%20Clans/";
  const houseImageRoot = "/Stammbäume/assets/images/houses";
  const neutralCrest = "/Stammbäume/assets/images/placeholders/neutral-crest.png";

  function family(id, name, emblem, options = {}) {
    return Object.freeze({
      id,
      name,
      imageSrc: emblem.startsWith("/") ? emblem : `${houseImageRoot}/${emblem}`,
      imageAlt: `Wappen Haus ${name}`,
      href: options.href || `${housePage}${options.page || "kleinehaeuser.html"}?haus=${encodeURIComponent(id)}`,
      seat: options.seat || "",
      liege: options.liege || "",
      rank: options.rank || "",
      featured: options.featured === true,
      featuredLabel: options.featuredLabel || "",
    });
  }

  function familySection(title, cards, variant = "") {
    return Object.freeze({ title, variant, cards: Object.freeze(cards) });
  }

  // Grafschaft: große Häuser, Llamreis Ankunft und die ausdrücklich gewünschten alten Clans.
  // Weitere Vasallen gehören auf ihre jeweilige Herrschaftsseite.
  const familySections = Object.freeze([
    familySection("Adelshäuser Celtigerns Wacht", [
      family("haus-draig", "Draig", "Llamreis Ankunft/haus-draig.png", { seat: "Gwynthor", liege: "Haus Pendrag", featured: true, featuredLabel: "Grafenhaus", page: "haus.html" }),
      family("haus-gafyr", "Gafyr", "Llamreis Ankunft/haus-gafyr.png", { seat: "Gwynthor", liege: "Haus Draig", page: "haus.html" }),
      family("haus-wyrm", "Wyrm", "Llamreis Ankunft/haus-wyrm.png", { seat: "Gwynthor", liege: "Haus Draig", page: "haus.html" }),
      family("haus-saethwyr", "Saethwyr", "Llamreis Ankunft/haus-saethwyr.png", { seat: "Gwynthor", liege: "Haus Draig", page: "haus.html" }),
      family("haus-gwefrydd", "Gwefrydd", "Artus Streben/haus-gwefrydd.png", { seat: "Rhosmere", liege: "Haus Draig", page: "haus.html" }),
      family("haus-gwyvern", "Gwyvern", "Gwendolyns Ufer/haus-gwyvern.png", { seat: "Abergwint", liege: "Haus Draig", page: "haus.html" }),
      family("haus-arwydd", "Arwydd", "Rhonwens Tränen/haus-arwydd.png", { seat: "Castellbryn", liege: "Haus Draig", page: "haus.html" }),
    ]),
    familySection("Ritterhäuser · Llamreis Ankunft", [
      family("haus-tlawd", "Tlawd", "Llamreis Ankunft/haus-tlawd.png", { seat: "Gwynthor", liege: "Gafyr" }),
      family("haus-rhyddid", "Rhyddid", "Llamreis Ankunft/haus-rhyddid.png", { seat: "Gwynthor, Mwyncraig", liege: "Wyrm" }),
      family("haus-gelyn", "Gelyn", "Llamreis Ankunft/haus-gelyn.png", { seat: "Gwynthor, Gwynthstorm", liege: "Draig" }),
      family("haus-cludwyr", "Cludwyr", "Llamreis Ankunft/haus-cludwyr.png", { seat: "Gwynthor, Bronhir", liege: "Wyrm" }),
      family("haus-chwedlonol", "Chwedonol", "Llamreis Ankunft/haus-chwedlonol.png", { seat: "Gwynthor, Glastraeth", liege: "Saethwyr" }),
      family("haus-balchder", "Balchder", "Llamreis Ankunft/haus-balchder.png", { seat: "Gwynthor", liege: "Draig" }),
      family("haus-eneiniog", "Eneiniog", "Llamreis Ankunft/haus-eneiniog.png", { seat: "Gwynthor", liege: "Saethwyr" }),
      family("haus-gostyn", "Gostyn", "Llamreis Ankunft/haus-gostyn.png", { seat: "Gwynthor, Bronfelen", liege: "Gafyr" }),
      family("haus-awenydd", "Awenydd", "Llamreis Ankunft/haus-awenydd.png", { seat: "Gwynthor", liege: "Draig" }),
      family("haus-awenor", "Awenor", "Llamreis Ankunft/haus-awenor.png", { seat: "Gwynthor", liege: "Draig" }),
      family("haus-loer", "Loer", "Llamreis Ankunft/haus-loer.png", { seat: "Gwynthor, Craithglyn", liege: "Wyrm" }),
      family("haus-dubhan-gwynthor", "Dubhan", "Llamreis Ankunft/haus-dubhan-gwynthor.png", { seat: "Gwynthor", liege: "Draig" }),
      family("haus-bleiddorn", "Bleiddorn", "Llamreis Ankunft/haus-bleiddorn.png", { seat: "Gwynthor", liege: "Draig" }),
      family("haus-cymrath-o-traethlan", "Cymrath O'Traethlan", "Llamreis Ankunft/haus-cymrath-o-traethlan.png", { seat: "Tŵr Traethlan", liege: "Draig" }),
      family("haus-macrell", "Macrell", "Llamreis Ankunft/Ritterliche/Macrell/macrell-emblem-v2.png", { rank: "Einfache Ritterfamilie" }),
    ]),
    familySection("Bürgerliche Häuser · Llamreis Ankunft", [
      family("haus-brandyddyn", "Brândyddyn", "Llamreis Ankunft/Bürgerliche/Gwynthor/Brândyddyn/brandyddyn-emblem.png", { seat: "Gwynthor", liege: "Draig", rank: "Bürgerliches Haus · Erhebung ausstehend" }),
      family("haus-curiad", "Curiad", "Llamreis Ankunft/Bürgerliche/Gwynthor/Curiad/curiad-emblem.png", { seat: "Gwynthor", liege: "Draig", rank: "Bürgerliches Haus · Erhebung ausstehend" }),
      family("haus-caelrith", "Caelrith", "Llamreis Ankunft/Bürgerliche/Gwynthor/Caelrith/caelrith-emblem.png", { seat: "Gwynthor", liege: "Draig", rank: "Bürgerliches Haus" }),
      family("haus-myrgath", "Myrgath", "Llamreis Ankunft/Bürgerliche/Gwynthor/Myrgath/myrgath-emblem.png", { seat: "Gwynthor", liege: "Draig", rank: "Bürgerliches Haus" }),
      family("haus-aelgorn", "Aelgorn", "Llamreis Ankunft/Bürgerliche/Gwynthor/Aelgorn/aelgorn-emblem.png", { seat: "Gwynthor", liege: "Draig", rank: "Bürgerliches Haus" }),
      family("haus-bradrhith", "Bradrhith", "Llamreis Ankunft/Bürgerliche/Gwynthor/Bradrhith.png", {"seat": "Bradrhith Hof", "liege": "Awenydd"}),
      family("haus-gwyllach", "Gwyllach", "Llamreis Ankunft/haus-gwyllach.png", { seat: "Gwynthor", liege: "Draig" }),
      family("haus-sgrechiwr", "Sgrechiwr", "Llamreis Ankunft/haus-sgrechiwr.png", { seat: "Lynthor", liege: "Draig" }),
      family("haus-draenmelyn", "Draenmelyn", "Llamreis Ankunft/Bürgerliche/Gwynthor/Draenmelyn.png", { seat: "Gwynthor", liege: "Draig" }),
      family("haus-pendrwn", "Pendrwn", "Llamreis Ankunft/Bürgerliche/Gwynthor/Pendrwn.png", { seat: "Gwynthor", liege: "Draig" }),
      family("haus-swyll", "Swyll", "Llamreis Ankunft/Bürgerliche/Gwynthor/Swyll.png", { seat: "Gwynthor", liege: "Draig" }),
      family("haus-cochdon", "Cochdon", "Llamreis Ankunft/Bürgerliche/Gwynthor/Cochdon.png", { seat: "Gwynthor", rank: "Bürgerliche Familie", href: `${housePage}kleinehaeuser.html?haus=haus-cochdon` }),
      family("haus-twyllod", "Twyllod", "Llamreis Ankunft/Bürgerliche/Gwynthor/Twyllod.png", { seat: "Twyllod-Hof · Gwynthor", rank: "Bürgerliche Familie", href: `${housePage}kleinehaeuser.html?haus=haus-twyllod` }),
      family("haus-aelmor", "Aelmor", "Llamreis Ankunft/Bürgerliche/Gwynthor/Aelmor.png", { seat: "Gwynthor", liege: "Draig" }),
      family("haus-maerllys", "Maerllys", "Llamreis Ankunft/Bürgerliche/Gwynthor/Maerllys/maerllys-emblem.png", { seat: "Gwynthor", liege: "Draig" }),
      family("gwniwr", "Gwniwr", "Llamreis Ankunft/Bürgerliche/Gwynthor/Gwniwr/gwniwr-emblem.png", { seat: "Gwynthor", liege: "Draig" }),
      family("haus-braglas", "Braglas", "Llamreis Ankunft/Bürgerliche/Gwynthor/Braglas.png", { seat: "Gwynthor", liege: "Draig" }),
      family("haus-tonnarth", "Tonnarth", "Llamreis Ankunft/Bürgerliche/Gwynthor/Tonnarth.png", { seat: "Gwynthor", liege: "Draig" }),
      family("haus-ysgrif", "Ysgrif", "Llamreis Ankunft/Bürgerliche/Gwynthor/Ysgrif.png", { seat: "Gwynthor", liege: "Draig" }),
      family("haus-falchdyn", "Falchdyn", "Llamreis Ankunft/Bürgerliche/Gwynthor/Falchdyn.png", { seat: "Gwynthor", liege: "Draig" }),
      family("haus-coeddu", "Coeddu", "Llamreis Ankunft/Bürgerliche/Gwynthor/Coeddu.png", { seat: "Gwynthor", liege: "Draig", rank: "Bürgerliches Haus" }),
      family("craigddu", "Craigddu", "Llamreis Ankunft/Bürgerliche/Gwynthor/Craigddu.png", { seat: "Gwynthor", liege: "Draig", rank: "Bürgerliches Haus" }),
      family("haus-trevoryn", "Trevoryn", "Llamreis Ankunft/Bürgerliche/Gwynthor/Trevoryn.png", { seat: "Gwynthor · Krumme Kanne", liege: "Draig", rank: "Bürgerliches Haus" }),
      family("haus-raves", "Raves", "Llamreis Ankunft/Bürgerliche/Gwynthor/Raves.png", { seat: "Gwynthor · Göttliche Eleganz", liege: "Draig", rank: "Bürgerliches Haus" }),
      family("haus-vann", "Vann", "Llamreis Ankunft/Bürgerliche/Gwynthor/Vann.png", { seat: "Gwynthor · Celtigerns Letzte Rast", liege: "Draig", rank: "Bürgerliches Haus" }),
      family("haus-gofrann", "Gofrann", "Llamreis Ankunft/Bürgerliche/Gwynthor/Gofrann.png", { seat: "Gwynthor · Zum Dritten Funken", liege: "Tlawd", rank: "Bürgerliches Haus" }),
      family("haus-svathamar", "Svathamar", "Llamreis Ankunft/Bürgerliche/Gwynthor/Svathamar.png", { seat: "Gwynthor · Krumme Kanne", liege: "Draig", rank: "Bürgerliches Haus" }),
      family("haus-dubhdarach", "Dubhdarach", "Llamreis Ankunft/Bürgerliche/Gwynthor/Dubhdarach.png", { seat: "Gwynthor · Krumme Kanne", liege: "Draig", rank: "Bürgerliches Haus" }),
      family("haus-fontani", "Fontani", "Llamreis Ankunft/Bürgerliche/Gwynthor/Fontani.png", { seat: "Gwynthor · Badehaus", liege: "Draig", rank: "Bürgerliches Haus" }),
      family("haus-rhwyd", "Rhwyd", "Llamreis Ankunft/Bürgerliche/Gwynthor/Rhwyd.png", { seat: "Gwynthor", liege: "Draig", rank: "Bürgerliches Haus" }),
      family("haus-penrudd", "Penrudd", "Llamreis Ankunft/Bürgerliche/Bannkreis Gwynthor/Penrudd.png", { seat: "Bannkreis Gwynthor · Zum Roten Tor · Penrudd-Hof", liege: "Draig", rank: "Bürgerliches Haus" }),
      family("haus-llythfor", "Llythfor", "Llamreis Ankunft/Bürgerliche/Gwynthor/Llythfor.png", { seat: "Gwynthor", rank: "Bürgerliche Familie", href: `${housePage}kleinehaeuser.html?haus=haus-llythfor` }),
      family("perllan", "Perllan", "Llamreis Ankunft/Bürgerliche/Gwynthor/Perllan/perllan-emblem.png", { seat: "Gwynthor", rank: "Bürgerliche Familie" }),
      family("melog", "Melog", "Llamreis Ankunft/Bürgerliche/Gwynthor/Melog/melog-emblem.png", { seat: "Gwynthor", liege: "Draig", rank: "Bürgerliche Familie" }),
      family("pert", "Pert", "Llamreis Ankunft/Bürgerliche/Gwynthor/Pert/pert-emblem.png", { seat: "Gwynthor · Hof Maesglas", liege: "Draig", rank: "Bürgerliche Familie" }),
      family("haus-mur", "Mur", "Llamreis Ankunft/Bürgerliche/Gwynthor/Mur/mur-emblem-v2.png", { rank: "Bürgerliche Familie" }),
      family("haus-gofal", "Gofal", "Llamreis Ankunft/Bürgerliche/Gwynthor/Gofal/gofal-emblem-v2.png", { rank: "Bürgerliche Familie" }),
      family("haus-caws", "Caws", "Llamreis Ankunft/Bürgerliche/Gwynthor/Caws/caws-emblem-v2.png", { seat: "Gwaulwyn", rank: "Bürgerliche Familie" }),
      family("haus-penwaig", "Penwaig", "Llamreis Ankunft/Bürgerliche/Gwynthor/Penwaig/penwaig-emblem-v2.png", { rank: "Bürgerliche Familie" }),
      family("haus-hwylbren", "Hwylbren", "Llamreis Ankunft/Bürgerliche/Gwynthor/Hwylbren/hwylbren-emblem-v2.png", { rank: "Bürgerliche Familie" }),
      family("haus-gwlannor", "Gwlannor", "Llamreis Ankunft/Bürgerliche/Gwynthor/Gwlannor/gwlannor-emblem-v1.png", { seat: "Gwynthor", liege: "Saethwyr", rank: "Bürgerliches Haus" }),
      family("haus-gwernant", "Gwernant", "Llamreis Ankunft/Bürgerliche/Gwynthor/Gwernant/gwernant-emblem.png", { seat: "Gwynthor", liege: "Draig", rank: "Bürgerliche Händlerfamilie" }),
      family("haus-gwregysdu", "Gwregysdu", "Llamreis Ankunft/Bürgerliche/Gwynthor/Gwregysdu.png", { seat: "Gwynthor", liege: "Draig", rank: "Bürgerliches Haus" }),
      family("haus-valerus", "Valerus", "Venalys/haus-valerus.png", { seat: "Gwynthor · Die rote Klaue", rank: "Bürgerliches Haus" }),
      family("haus-fearnan", "Fearnan", "/AleriaAlmanach/assets/gwynthor-heime/fearnan/wappen.png", { seat: "Gwynthor", liege: "Draig", rank: "Bürgerliche Familie" }),
      family("haus-torvik", "Torvik", "/AleriaAlmanach/assets/gwynthor-heime/torvik/wappen.png", { seat: "Gwynthor", liege: "Draig", rank: "Bürgerliche Familie" }),
      family("haus-celynfor", "Celynfor", "/AleriaAlmanach/assets/gwynthor-heime/celynfor/wappen.png", { seat: "Gwynthor", liege: "Draig", rank: "Bürgerliche Familie" }),
      family("haus-ysgellfor", "Ysgellfor", "/Stammbäume/assets/images/houses/Llamreis Ankunft/Bürgerliche/Gwynthor/fleischsammler/haus-ysgellfor.png", {"seat":"Caer Ysgellfor · Gwynthor","rank":"Bürgerliche Familie","href":"/Stammbäume/Stammbaum.html?family=haus-ysgellfor&mode=view"}),
      family("haus-helfaen", "Helfaen", "/Stammbäume/assets/images/houses/Llamreis Ankunft/Bürgerliche/Gwynthor/fleischsammler/haus-helfaen.png", {"seat":"Jagdhaus Helfaen · Gwynthor","rank":"Bürgerliche Familie","href":"/Familien%20H%C3%A4user%20und%20Clans/kleinehaeuser.html?haus=haus-helfaen"}),
      family("haus-marchwern", "Marchwern", "/Stammbäume/assets/images/houses/Llamreis Ankunft/Bürgerliche/Gwynthor/fleischsammler/haus-marchwern.png", {"seat":"Marchwern-Gestüt · Gwynthor","rank":"Bürgerliche Familie","href":"/Familien%20H%C3%A4user%20und%20Clans/kleinehaeuser.html?haus=haus-marchwern"}),
      family("haus-tirfelyn", "Tirfelyn", "/Stammbäume/assets/images/houses/Llamreis Ankunft/Bürgerliche/Gwynthor/fleischsammler/haus-tirfelyn.png", {"seat":"Tirfelyn-Hof · Gwynthor","rank":"Bürgerliche Familie","href":"/Familien%20H%C3%A4user%20und%20Clans/kleinehaeuser.html?haus=haus-tirfelyn"}),
      family("haus-dolweth", "Dolweth", "/Stammbäume/assets/images/houses/Llamreis Ankunft/Bürgerliche/Gwynthor/fleischsammler/haus-dolweth.png", {"seat":"Dolweth-Kate · Gwynthor","rank":"Bürgerliche Familie","href":"/Stammbäume/Stammbaum.html?family=haus-dolweth&mode=view"}),
      family("haus-brynial", "Brynial", "/Stammbäume/assets/images/houses/Llamreis Ankunft/Bürgerliche/Gwynthor/fleischsammler/haus-brynial.png", {"seat":"Brynial-Kate · Gwynthor","rank":"Bürgerliche Familie","href":"/Stammbäume/Stammbaum.html?family=haus-brynial&mode=view"}),
      family("haus-bragwen", "Bragwen", "/Stammbäume/assets/images/houses/Llamreis Ankunft/Bürgerliche/Gwynthor/fleischsammler/haus-bragwen.png", {"seat":"Brauerhof Bragwen & Eiddfer · Gwynthor","rank":"Bürgerliche Familie","href":"/Stammbäume/Stammbaum.html?family=haus-bragwen&mode=view"}),
      family("haus-eiddfer", "Eiddfer", "/Stammbäume/assets/images/houses/Llamreis Ankunft/Bürgerliche/Gwynthor/fleischsammler/haus-eiddfer.png", {"seat":"Brauerhof Bragwen & Eiddfer · Gwynthor","rank":"Bürgerliche Familie","href":"/Stammbäume/Stammbaum.html?family=haus-eiddfer&mode=view"}),
      family("haus-argall", "Argall", "Llamreis Ankunft/Bürgerliche/Llysfaen/Argall.png", { seat: "Llysfaen", liege: "Wyrm" }),
      family("haus-blevis", "Blevis", neutralCrest, { seat: "Llysfaen", liege: "Wyrm" }),
      family("haus-brogar", "Brogar", neutralCrest, { seat: "Llysfaen", liege: "Wyrm" }),
      family("haus-crewe", "Crewe", neutralCrest, { seat: "Llysfaen", liege: "Wyrm" }),
      family("haus-glyn", "Glyn", neutralCrest, { seat: "Llysfaen", liege: "Wyrm" }),
      family("haus-jernigan", "Jernigan", neutralCrest, { seat: "Llysfaen", liege: "Wyrm" }),
      family("haus-talfryn", "Talfryn", neutralCrest, { seat: "Llysfaen", liege: "Wyrm" }),
      family("haus-tarw", "Tarw", neutralCrest, { seat: "Craithglyn", liege: "Wyrm" }),
      family("haus-tynged", "Tynged", neutralCrest, { seat: "Craithglyn", liege: "Wyrm" }),
    ]),
    familySection("Ausgestorbene Häuser", [
      family("haus-ard-conbhron", "Ard Conbhrón", "Antike Crannath Clans/haus-ard-conbhron.png", { seat: "Lycath", page: "haus.html" }),
      family("haus-illysywen", "Illysywen", "Rhonwens Tränen/haus-illysywen.png", { seat: "Castellbryn", page: "haus.html" }),
      family("haus-ui-talamh", "Ui Talamh", "Antike Crannath Clans/haus-ui-talamh.png", { seat: "Antikes Gwynthor", page: "haus.html" }),
    ], "extinct"),
  ]);

  window.KONTINENTE_DATA = {
    meta: {
      id: "grafschaft-celtigerns-wacht",
      title: "Grafschaft Celtigerns Wacht - Gwyl Celtigern - Aleria",
      type: "Grafschaft",
      status: "Entwurf",
      template: "grafschaft",
    },
    name: "Grafschaft Celtigerns Wacht",
    canonicalPath: "Kontinente > Estryll > Königreich Cenyr > Grafschaft Celtigerns Wacht",
    hierarchy: [
      { type: "Sammlung", name: "Kontinente", slug: "kontinente" },
      { type: "Kontinent", name: "Estryll", slug: "estryll" },
      { type: "Königreich", name: "Cenyr", slug: "cenyr" },
      { type: "Grafschaft", name: "Celtigerns Wacht", slug: "celtigerns-wacht" },
    ],
    view: {
      familyScope: { kingdom: "Cenyr", county: "Celtigerns Wacht", barony: "Llamreis Ankunft" },
      familySections,
      portraitFamilyIds: {
        Arwydd: "haus-arwydd",
        Draig: "haus-draig",
        Gafyr: "haus-gafyr",
        Gwefrydd: "haus-gwefrydd",
        Gwyllach: "haus-gwyllach",
        Gwyvern: "haus-gwyvern",
        Saethwyr: "haus-saethwyr",
        Wyrm: "haus-wyrm",
      },
      portraitImages: {
        "Meurig Draig": "/Stammbäume/assets/images/portraits/haus-draig/meurig-draig.jpg",
        "Vakant": "/Stammbäume/assets/images/placeholders/male.png",
      },
      mapHref: "/Karten/karte.html?map=cenyr-celtigerns-wacht",
      familyTreePage,
      defaultTownIcon: "/IconOrdner/Welt%20Pins/Stadt.png",
    },
  };

  window.ORT_DATA = window.KONTINENTE_DATA;
})();
