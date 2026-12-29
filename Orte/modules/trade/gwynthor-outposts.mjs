import { projectOutposts } from './trade-outposts.mjs';

// Unbeschriebene Markierungen der öffentlichen Bannkreiskarte.
const mapId = 'cenyr-celtigerns-wacht-llamrais-ankunft-gwynthor-bannkreis';
export const outposts = projectOutposts(mapId, 'gwynthor-marking-', {
  Mine: [
    ['017', 0.09130859375, 0.057739682539682535, 'westlich von Castell Awenor'],
    ['027', 0.115234375, 0.10281904761904762, 'südwestlich von Castell Awenor'],
    ['036', 0.189208984375, 0.1373777777777778, 'südlich von Castell Awenor'],
    ['051', 0.194091796875, 0.22027936507936507, 'am nördlichen Berghang'],
    ['061', 0.277099609375, 0.27996190476190475, 'am westlichen Gebirgskamm'],
    ['069', 0.35009765625, 0.31424761904761905, 'westlich von Castell Tlawd'],
    ['076', 0.28369140625, 0.3580571428571429, 'nordwestlich der Salzmine'],
    ['082', 0.1787109375, 0.38789841269841274, 'am Fluss im Westgebirge'],
    ['083', 0.40966796875, 0.3910730158730159, 'nördlich von Castell Gafyr'],
    ['093', 0.2451171875, 0.43833015873015874, 'westlich von Castell Draig'],
    ['106', 0.261474609375, 0.5028190476190476, 'am westlichen Stadtrand']
  ],
  Bauernhof: [
    ['002', 0.3720703125, 0.020457142857142858, 'nördlich von Castell Awenydd'],
    ['014', 0.12060546875, 0.047123809523809526, 'am Weg nach Castell Awenor'],
    ['020', 0.428466796875, 0.07850793650793651, 'östlich von Castell Awenydd'],
    ['028', 0.634521484375, 0.10553650793650794, 'nördlich von Hof Caehelyg'],
    ['032', 0.467041015625, 0.11696507936507937, 'nördlich von Owains Pferdehof'],
    ['098', 0.98095703125, 0.45982222222222224, 'am Ostrand'],
    ['137', 0.89697265625, 0.6502984126984127, 'westlich des Twyllod-Hofs'],
    ['147', 0.07470703125, 0.7214095238095238, 'am südwestlichen Küstenweg']
  ],
  Landgut: [
    ['029', 0.68310546875, 0.10753015873015874, 'südlich des Bradrhith-Hofs'],
    ['088', 0.59173583984375, 0.4154206349206349, 'am Nordufer vor Gwynthor'],
    ['119', 0.9326171875, 0.567847619047619, 'nördlich des Twyllod-Hofs'],
    ['162', 0.279296875, 0.8120190476190476, 'am südlichen Waldsaum']
  ],
  Rittergut: [
    ['049', 0.947021484375, 0.20813333333333334, 'nördlich des Halenrhyd-Landgestüts'],
    ['117', 0.1162109375, 0.5532571428571429, 'an der westlichen Brücke'],
    ['166', 0.177978515625, 0.8690857142857142, 'südlich von Hof Maesglas']
  ],
  Rosszuchtsiedlung: [
    ['022', 0.97509765625, 0.09265396825396825, 'im Nordosten'],
    ['030', 0.60546875, 0.11233650793650794, 'nördlich von Hof Caehelyg'],
    ['038', 0.385498046875, 0.1497968253968254, 'südöstlich von Castell Awenydd'],
    ['163', 0.205078125, 0.8167365079365079, 'südöstlich von Hof Maesglas']
  ],
  Jagdhaus: [
    ['018', 0.47430419921875, 0.04977619047619048, 'im Nordwald'],
    ['023', 0.27606201171875, 0.09506031746031746, 'westlich von Castell Awenydd'],
    ['025', 0.772216796875, 0.09882539682539683, 'im nordöstlichen Wald'],
    ['037', 0.896240234375, 0.1449015873015873, 'westlich des Handelskontors'],
    ['108', 0.048095703125, 0.5166031746031746, 'am Westrand'],
    ['120', 0.177001953125, 0.5741079365079366, 'östlich der westlichen Brücke']
  ],
  Taverne: [
    ['013', 0.25732421875, 0.040768253968253974, 'am nördlichen Waldweg'],
    ['044', 0.6708984375, 0.1868, 'östlich von Hof Caehelyg'],
    ['045', 0.443359375, 0.1925142857142857, 'bei Owains Pferdehof'],
    ['062', 0.8701171875, 0.27886349206349204, 'westlich des Halenrhyd-Landgestüts'],
    ['144', 0.158447265625, 0.7055301587301588, 'nördlich von Hof Maesglas']
  ],
  Gasthof: [
    ['113', 0.632080078125, 0.5362857142857143, 'vor dem Osttor'],
    ['145', 0.762939453125, 0.710615873015873, 'am östlichen Küstenweg']
  ],
  Grenzposten: [
    ['001', 0.072509765625, 0.019015873015873014, 'im Nordwesten'],
    ['011', 0.942138671875, 0.039060317460317455, 'im Nordosten'],
    ['126', 0.98876953125, 0.5909412698412698, 'an der Ostküste'],
    ['150', 0.015869140625, 0.7402857142857143, 'an der Südwestküste']
  ],
  Turnierplatz: [
    ['075', 0.6708984375, 0.3499936507936508, 'am See']
  ],
  Zirkus: [
    ['153', 0.40234375, 0.7499809523809524, 'südlich der Stadtmauer']
  ]
});
