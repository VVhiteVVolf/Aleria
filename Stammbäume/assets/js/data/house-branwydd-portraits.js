const directory = 'assets/images/portraits/haus-branwydd';

// In den Gegenakten bereits geführte Eheleute behalten ihre IDs.
const portraits = {
  'artemir-branwydd': 'artemir-branwydd-v2',
  'cyffin-branwydd': 'cyffin-branwydd-v1',
  'unknown-mablen-spouse': 'iorath-branwydd-v1',
  'cynog-branwydd': 'cynog-branwydd-v1',
  'merfyn-branwydd': 'merfyn-branwydd-v1',
  'rhun-branwydd': 'rhun-branwydd-v1',
  'meinir-branwydd': 'meinir-branwydd-v1',
  'partner-elisedd-talfryn': 'tangwen-branwydd-v1',
  'partner-ilar-jernigan': 'gwenfron-branwydd-v1',
  'partner-owrell-jernigan': 'mairwen-branwydd-v1',
  'unknown-talaneth-spouse': 'emlyn-branwydd-v1',
  'unknown-anelen-spouse': 'owain-branwydd-v1',
  'aled-branwydd': 'aled-branwydd-v1',
  'llio-branwydd': 'llio-branwydd-v1',
  'madog-branwydd': 'madog-branwydd-v2',
  'arianell-branwydd': 'arianell-branwydd-v1',
  'sioned-branwydd': 'sioned-branwydd-v3',
  'garan-branwydd': 'garan-branwydd-v1',
  'elenid-branwydd': 'elenid-branwydd-v1',
  'catrin-branwydd': 'catrin-branwydd-v1',
  'dyfan-branwydd': 'dyfan-branwydd-v1',
  'beda-branwydd': 'beda-branwydd-v1',
  'alwen-branwydd': 'alwen-branwydd-v1',
  'eifion-branwydd': 'eifion-branwydd-v1',
  'enid-branwydd': 'enid-branwydd-v1',
  'teilo-branwydd': 'teilo-branwydd-v1'
};

export const HOUSE_BRANWYDD_PORTRAITS = Object.freeze(Object.fromEntries(
  Object.entries(portraits).map(([id, file]) => [id, `${directory}/${file}.webp`])
));
