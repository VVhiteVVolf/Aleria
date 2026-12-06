const SCENE_ART = './assets/gwynthor-waisenhaus';

const SCENES = [
  {
    id: 'pforte-hof',
    title: 'Pforte und Hof',
    image: `${SCENE_ART}/cover.webp`,
    intro: [
      'Von der Gasse am Hafenrand führt ein schweres Holztor in den gepflasterten Hof. Unter dem Vordach ist Platz für Lieferungen. Eine Bank steht dort, wo man warten kann, ohne beim Tragen der Säcke im Weg zu sein. Hinter der Tür auf der anderen Seite liegen die Stuben des Hauses.',
      'Wer etwas abgeben oder mit der Hausvorsteherin sprechen möchte, meldet sich an der Pforte. Für ein erstes Gespräch über die Aufnahme eines Kindes kann man von hier aus in die Schreibstube gehen.'
    ],
    hint: 'Um ein erstes Gespräch bitten, eine Lieferung abgeben oder eine Nachricht aus dem Viertel überbringen.',
    emptyTitle: 'Ein Klopfen an der Pforte',
    emptyText: 'An der Pforte ist Platz für eine Ankunft oder eine kurze Begegnung.'
  },
  {
    id: 'lehrstube',
    title: 'Die Lehrstube',
    image: `${SCENE_ART}/scenes/lehrstube-v1.webp`,
    intro: [
      'Unter den Fenstern stehen Bänke und grobe Tische. Die Kinder üben auf Schiefertafeln Buchstaben und rechnen mit kleinen Holzstücken. Am hellen Tisch liegen Stoffreste zum Stopfen und Säumen. Wer länger im Haus ist, kann den Jüngeren einen Handgriff zeigen.',
      'Geübt wird an Dingen, die im Alltag gebraucht werden. Ein Kind liest einen kurzen Brief, ein anderes zählt Münzen für einen Einkauf ab. Beim Ausbessern darf man eine Naht wieder auftrennen und es noch einmal versuchen.'
    ],
    hint: 'Eine Übung anleiten, beim Lesen helfen oder eine einfache Ausbesserung zeigen.',
    emptyTitle: 'Eine freie Bank',
    emptyText: 'Auf dem Tisch liegen eine Tafel und ein Stück Kreide bereit.'
  },
  {
    id: 'schreibstube',
    title: 'Die Schreibstube',
    image: `${SCENE_ART}/scenes/schreibstube-v1.webp`,
    intro: [
      'Die kleine Schreibstube öffnet sich zum Hof. Auf dem Tisch liegen das Hausbuch, ein Tintenfass und ein Stapel gefalteter Briefe. Für vertrauliche Gespräche kann die Tür geschlossen werden. Die Unterlagen zu den Kindern bleiben in der Stube.',
      'Wer einem älteren Kind einen Lehrplatz anbieten möchte, bespricht hier, was der Alltag am neuen Ort verlangt. Das Haus fragt nach der Arbeit, dem Schlafplatz und danach, wer sich um das Kind kümmert, wenn es krank wird. Auch die Wünsche des Kindes gehören ins Gespräch.'
    ],
    hint: 'Eine Aufnahme besprechen, einen Lehrplatz anbieten oder sich nach einer früheren Vermittlung erkundigen.',
    emptyTitle: 'Ein Gespräch am Schreibtisch',
    emptyText: 'Für ein vertrauliches Gespräch stehen zwei Stühle bereit.'
  }
];

export function buildWaisenhausScenes() {
  return SCENES.map(scene => ({
    schemaVersion: 1,
    pageTitle: scene.title,
    commentThreadKey: `waisenhaus-${scene.id}`,
    image: scene.image,
    imageWidth: 34,
    imageTall: true,
    imageFit: 'cover',
    imagePosition: 'center',
    sessionPage: true,
    sessionIntro: scene.intro.map(text => `<p>${text}</p>`).join(''),
    sessionLocation: `Gwynthor-Stadt · Waisenhaus · ${scene.title}`,
    sessionHint: scene.hint,
    sessionParticipants: [],
    sessionEmptyTitle: scene.emptyTitle,
    sessionEmptyText: scene.emptyText,
    sessionDateAleria: { year: null, month: null, day: null }
  }));
}
