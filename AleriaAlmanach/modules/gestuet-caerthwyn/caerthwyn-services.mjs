import { CAERTHWYN_ASSETS, caerthwynIllustration, paragraphs } from './caerthwyn-layout.mjs';

const serviceIcon = id => `${CAERTHWYN_ASSETS}/services/${id}-v1.png`;

export function buildCaerthwynServicesPage(breeds, offer) {
  const [introduction, selection, training, advice, ...care] = offer.paragraphs;
  const breedServices = breeds.map(breed => ({
    title: breed.name,
    icon: serviceIcon(breed.id),
    description: paragraphs(breed.paragraphs),
    terms: `Richtwert der Hofakte · ${breed.price}`
  }));
  return {
    pageTitle: 'Zucht & Angebot',
    commentThreadKey: 'zucht-angebot',
    guildServicesPage: true,
    ...caerthwynIllustration('koppel'),
    guildServices: {
      title: 'Pferdezucht, Beratung und Pflege',
      introduction: paragraphs([introduction]),
      services: [
        ...breedServices,
        {
          title: 'Pflege und Wiederaufbau',
          icon: serviceIcon('pflege'),
          description: paragraphs(care),
          clients: 'Halter kranker, verletzter oder verunsicherter Pferde',
          terms: 'Aufnahme nach Prüfung. Der Obolus wird mit dem Hof vereinbart.'
        },
        {
          title: 'Beratung und Vorstellung',
          icon: serviceIcon('beratung'),
          description: paragraphs([advice]),
          scope: 'Eignung, Temperament und vorgesehener Einsatz'
        },
        {
          title: 'Anreiten und Zuchtdeckungen',
          icon: serviceIcon('anreiten'),
          description: paragraphs([training]),
          scope: 'Grundausbildung eigener Tiere und ausgewählte Deckungen für bewährte Partner'
        }
      ],
      process: paragraphs([selection, 'Wer ein Pferd ansehen oder zur Pflege bringen möchte, meldet sich tagsüber am Hoftor und bespricht sein Anliegen mit dem Gestüt.']),
      conditions: paragraphs(['Vorstellung und Verkauf werden persönlich vereinbart. Bei der Abgabe entscheidet Sath nach der Eignung von Pferd und Halter.'])
    }
  };
}
