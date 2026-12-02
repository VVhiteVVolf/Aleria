export const KLOSTER_FAMILY_NAME = "O'Cenyr";

function resident(givenName, role, age, status, biography) {
  return {
    name: `${givenName} ${KLOSTER_FAMILY_NAME}`,
    subtitle: `${role} · ${age} Jahre · ${status}`,
    biography
  };
}

export const KLOSTER_PEOPLE = {
  asketenmeister: resident('Maelgorn', 'Asketenmeister', 450, 'vor Kurzem verstorben',
    'Maelgorn wuchs als Waise im Kloster auf. Als Meister der Kampfweise der Sylvanaeth verantwortete er die Lehre, das gemeinsame Leben und die Wacht an den Heiligtümern. Für die Nachfolge bestimmte er seine Schülerin Arianwen und seinen Schüler Rhydan. Das Porträt zeigt ihn zu Lebzeiten in der Meditation.'),
  hueterin: resident('Arianwen', 'Hüterin', 200, 'vorgesehene Nachfolgerin',
    'Arianwen wurde als Waisenkind in die Stille Einkehr aufgenommen. Mit zweihundert Jahren wirkte sie wie eine Frau Anfang dreißig. Maelgorn vertraute ihr die Unterweisung und die Einkehr im Kloster an. Sie sollte mit Rhydan die Nachfolge antreten. Ihr heutiger Verbleib ist offen.'),
  hueter: resident('Rhydan', 'Hüter', 200, 'vorgesehener Nachfolger',
    'Rhydan wuchs in der Waisenstube auf. Mit zweihundert Jahren wirkte er wie ein Mann Mitte dreißig. Maelgorn vertraute ihm die Wacht an den Wegen und Heiligtümern an. Er sollte mit Arianwen die Nachfolge antreten. Sein heutiger Verbleib ist offen.')
};
