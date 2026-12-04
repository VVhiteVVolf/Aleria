// Each pair describes a two-way passage between existing modules in one castle.
export const CASTLE_AREA_CONNECTIONS = {
  'castell-ceirwyn': [
    ['', 'rundturm'], ['', 'gaerten-stallungen'], ['', 'wache-und-verlies'], ['', 'burgwirtschaft'],
    ['rundturm', 'saal-und-rat'], ['rundturm', 'wohnen-und-gaeste'], ['rundturm', 'gemach-des-barons'],
    ['', 'thronsaal'], ['thronsaal', 'saal-und-rat'], ['thronsaal', 'ratsfluegel'],
    ['saal-und-rat', 'ratsfluegel'], ['saal-und-rat', 'wohnen-und-gaeste'],
    ['burgwirtschaft', 'hofwerkstaetten'], ['hofwerkstaetten', 'gaerten-stallungen']
  ],
  'castell-gwefrydd': [
    ['', 'ringgarten-burgstall'], ['', 'hauswache'], ['', 'burganleger'], ['', 'bergfried'],
    ['bergfried', 'rundturm'], ['bergfried', 'saal-und-rat'], ['bergfried', 'gemach-des-barons'],
    ['', 'thronsaal'], ['thronsaal', 'bergfried'], ['thronsaal', 'saal-und-rat'],
    ['saal-und-rat', 'handelsarchiv'], ['saal-und-rat', 'gasttrakt'],
    ['burgwirtschaft', 'burganleger'], ['burgwirtschaft', 'ringgarten-burgstall'],
    ['hauswache', 'burgverlies'], ['hauswache', 'rundturm']
  ],
  'castell-arwydd': [
    ['', 'terrassengarten'], ['', 'felsensaal-rat'], ['', 'burganleger'], ['', 'bergfried'], ['', 'wache-und-verlies'],
    ['burganleger', 'felsversorgung'], ['felsversorgung', 'felsensaal-rat'],
    ['terrassengarten', 'kliffwohntrakt'], ['kliffwohntrakt', 'felsensaal-rat'],
    ['', 'thronsaal'], ['thronsaal', 'felsensaal-rat'],
    ['bergfried', 'ritterfuersten-gemach'], ['bergfried', 'wache-und-verlies']
  ],
  'castell-gwyvern': [
    ['', 'thronsaal'], ['thronsaal', 'grosser-saal'], ['thronsaal', 'kanzlei-und-rat']
  ],
  'castell-pendrag': [
    ['', 'koenigliche-burgwache'], ['', 'koenigliche-gaerten'], ['', 'koenigliche-stallungen'], ['', 'koeniglicher-bergfried'],
    ['', 'koeniglicher-thronsaal'],
    ['koeniglicher-bergfried', 'koeniglicher-thronsaal'], ['koeniglicher-bergfried', 'koenigliche-kapelle'],
    ['koeniglicher-bergfried', 'bibliothek-und-sternterrasse'], ['koeniglicher-bergfried', 'festsaal-gemaecher'],
    ['koeniglicher-thronsaal', 'ratskammer-des-koenigs'], ['ratskammer-des-koenigs', 'koenigliche-kanzlei-archiv'],
    ['koenigliche-burgwache', 'koenigliches-felsverlies'], ['koenigliche-stallungen', 'koeniglicher-versorgungstrakt'],
    ['koeniglicher-versorgungstrakt', 'festsaal-gemaecher'], ['festsaal-gemaecher', 'koeniglicher-gaestefluegel'],
    ['koeniglicher-gaestefluegel', 'koenigliche-gaerten']
  ]
};
