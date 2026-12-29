import counties from './counties.source.json' with { type: 'json' };
import { territoryHref } from '../territory-page/territory-reference.mjs';
import { realmNavigationMarkup } from '../territory-page/territory-navigation-template.mjs';
import { realmHouse } from '../territory-page/realm-house-source.mjs';

export function renderCenyrCounties(registry) {
  const links = counties.map(county => {
    const href = territoryHref(county.id, registry);
    if (!href) throw new Error(`Grafschaft fehlt im Territorialregister: ${county.id}`);
    return {
      ...county, href, houses: county.houses.map(realmHouse),
      imageSrc: `/Stammbäume/assets/images/regions/${county.banner}.png`,
      imageAlt: `Banner der Grafschaft ${county.title}`,
    };
  });
  return `<section class="cenyr-counties" aria-labelledby="cenyr-counties-title">
  <img class="cenyr-counties-crest" src="/Stammbäume/assets/images/regions/koenigreich-cenyr.png" alt="Wappen des Königreichs Cenyr" width="60" height="60" loading="lazy">
  <h3 id="cenyr-counties-title">Die neun Grafschaften Cenyrs und ihre Adelshäuser</h3>
  ${realmNavigationMarkup(links, 'Grafschaften und Adelshäuser Cenyrs')}
</section>`;
}
