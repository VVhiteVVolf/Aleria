const scene = (id, title, intro) => ({ id, title, intro: [intro] });
const ward = (id, title, ...scenes) => ({ id, title, scenes });

export const CENYR_CASTLE_WARDS = {
  'castell-ceirwyn': {
    title: 'Burganlage und Zugang',
    entrance: scene('inneres-burgtor', 'Am inneren Burgtor', 'Der Torbogen führt vom Aufstieg in den geschützten Hof. Hinter der Zugbrücke bricht das Gelände zur Stadt ab. Zwischen den hellen Pfeilern liegt weiter unten der Herbstwald.'),
    wards: [
      ward('gaerten-stallungen', 'Höhengarten und Stallungen',
        scene('hoehengarten', 'Im Höhengarten', 'Beete und niedrige Steinmauern fassen den Garten ein. Von der Brüstung fällt der Blick über Calons Dächer auf die roten und goldenen Kronen des Coed Y Felin.'),
        scene('stallungen', 'In den Stallungen am oberen Hof', 'Die Stallgasse liegt auf der trockenen Hofseite. Hufe klappern auf den Steinplatten. Wer talwärts reitet, kann hier satteln und den steilen Weg hinab im Blick behalten.')),
      ward('saal-und-rat', 'Herrensaal und Ratsstube',
        scene('herrensaal', 'Im Herrensaal', 'Gewebte Wandbehänge dämpfen den Hall im hohen Steinraum. Bei den Tischen steht eine Harfe. Zwischen den Fensterbögen fällt warmes Licht auf den Platz, an dem Gäste empfangen werden.'),
        scene('ratsstube', 'In der Ratsstube', 'Hinter der schweren Tür stehen ein Eichentisch und Bänke. Vom Fenster her fällt das Licht des Herbstwalds auf Abschriften, Briefe und Siegel. Hier ist Platz für eine Besprechung abseits des Saals.'))
    ]
  },
  'castell-gwyvern': {
    title: 'Burganlage und Brückentor',
    entrance: scene('innerer-burghof', 'Im inneren Burghof', 'Hinter dem Brückentor liegt ein kompakter Pflasterhof. Die hellen Mauern schirmen den Wind ab. Durch die Gänge sind weiter unten die Tide und das Rufen von den Kais zu hören.'),
    wards: [
      ward('wallgarten-wohntrakt', 'Wallgarten und Wohntrakt',
        scene('wallgarten', 'Im Wallgarten', 'Hinter den Mauern wachsen Kräuter und kleine Bäume im Windschatten. Von der Brüstung sind die Masten Abergwints über den beiden Flussarmen zu sehen.'),
        scene('gemach', 'Im Gemach am Fluss', 'Durch die tiefen Fenster fällt das Licht vom Fluss in das Gemach. Am Herd stehen Sitzplätze, und jenseits der Wasserstraße lehnen sich die Dächer der Stadt eng aneinander.')),
      ward('grosser-saal', 'Großer Saal',
        scene('grosser-saal', 'Im Großen Saal', 'Hohe Fenster werfen helles, vom Wasser reflektiertes Licht auf Stein und Holz. Für Gäste steht der mittlere Gang frei. Seitlich führen Türen zu den privateren Räumen.')),
      ward('burghafen', 'Burghafen',
        scene('burghafen', 'Am geschützten Burghafen', 'Auf der ruhigeren Seite der Insel liegt ein kleiner befestigter Liegeplatz. Boote können dort unterhalb der Mauern festmachen. Eine Treppe verbindet den Anleger mit dem inneren Hof.'))
    ]
  },
  'castell-arwydd': {
    title: 'Burganlage auf dem Felsbogen',
    entrance: scene('inneres-burgtor', 'Am inneren Burgtor', 'Der Durchgang öffnet sich im oberen Burgbereich. Der Weg darunter steigt aus der Oberstadt herauf. Zwischen den Mauern liegt der Hafen tief unterhalb des Felsbogens.'),
    wards: [
      ward('terrassengarten', 'Terrassengarten',
        scene('terrassengarten', 'Im Terrassengarten', 'Der Garten liegt auf einer schmalen, geschützten Terrasse am Burgfels. Niedrige Beete lassen den Blick über die Marmorstufen, die Dächer und den inneren Hafen frei.')),
      ward('felsensaal-rat', 'Felsensaal und Ratskammer',
        scene('felsensaal', 'Im Felsensaal', 'Eine Seite des Saals ist unmittelbar gegen den Fels gebaut. Von den hohen Fenstern fällt Seelicht auf die steinernen Bögen und auf den Platz, an dem Gäste ihren Empfang abwarten.'),
        scene('ratskammer', 'In der Ratskammer', 'Auf einer kleinen Tafel liegen Ladescheine und Meldungen vom Hafen. Durch die Fenster ist vom Felsensitz aus der Verkehr vor den Kais zu sehen.')),
      ward('burganleger', 'Burganleger am Fels',
        scene('burganleger', 'Am Burganleger', 'Stufen im Fels führen zu einem geschützten Liegeplatz an der Burgseite der Bucht. Das Rufen von den Stadtkais klingt herüber. Unter dem großen Bogen zieht der Weg zum Hafenviertel weiter.'))
    ]
  },
  'castell-gwefrydd': {
    title: 'Burganlage auf der Altstadtinsel',
    entrance: scene('torhaus', 'Im Torhaus', 'Von der Altstadtbrücke tritt man zwischen die dunklen Mauern des Torhauses. Der Stein unter dem Bogen ist vom Flusswind kühl. Dahinter öffnet sich der innere Burgbereich.'),
    wards: [
      ward('ringgarten-burgstall', 'Ringgarten und Burgstall',
        scene('ringgarten', 'Im Ringgarten', 'Im Windschatten der Rundmauer liegt ein schmaler Garten. Die Wege folgen dem Bogen des Mauerwerks. Zum Burghof führt ein niedriger Durchgang.'),
        scene('burgstall', 'Im Burgstall', 'Am Rand des inneren Hofs stehen die Stallboxen für die Pferde, die auf der Insel bleiben. Für längere Ausritte führt der Weg über die Brücke zu den Weiden des Hinterlands.')),
      ward('saal-und-rat', 'Großer Saal und Ratsstube',
        scene('grosser-saal', 'Im Großen Saal', 'Der langgestreckte Saal liegt hinter den dunklen Ringmauern. Das Wasserlicht erreicht die Fensterbögen, während hinab zum Hof eine Seitentür offensteht.'),
        scene('ratsstube', 'In der Ratsstube am Fluss', 'Von der Tafel aus blickt man auf die nahe Altstadtbrücke. Nachrichten aus den Hafenvierteln und vom Markt lassen sich hier fern vom geschäftigen Burghof besprechen.')),
      ward('burganleger', 'Burganleger am Fluss',
        scene('burganleger', 'Am Anleger der Burginsel', 'Der kleine Liegeplatz sitzt am Flussfuß des alten Mauerrings. Auf kurzem Weg gelangt man hinauf zum Torhaus. Jenseits des Flussarms öffnet sich der Blick auf die dicht bebaute Hafeninsel.'))
    ]
  }
};
