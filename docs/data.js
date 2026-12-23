// Everything a person can pick: finishes, colours, zones, layouts and ready-made schemes.
// Finish numbers: metal, rough = base layer; coat, coatRough = clear lacquer; flake = sparkle; pearl = colour shift; pat = surface pattern
export const PAT = { none: 0, brushed: 1, carbon: 2, plaid: 3, leather: 4, wood: 5, suede: 6 };
const f = (label, metal, rough, coat, coatRough, flake = 0, pearl = 0, pat = 'none', note = '') => ({ label, metal, rough, coat, coatRough, flake, pearl, pat: PAT[pat], note });
export const FINISH = {
  gloss: f('Gloss', 0, .5, 1, .03, 0, 0, 'none', 'Solid colour under clear lacquer'),
  metallic: f('Metallic', .72, .4, 1, .03, .55, 0, 'none', 'Fine aluminium flake'),
  pearl: f('Pearl', .5, .34, 1, .03, .3, 1, 'none', 'Colour shifts towards the edges'),
  candy: f('Candy', 1, .2, 1, .02, .18, .45, 'none', 'Deep tint over bright metal'),
  satin: f('Satin', .25, .42, .55, .32, .12, 0, 'none', 'Soft sheen, no sharp reflections'),
  matte: f('Matte', 0, .82, 0, .5, 0, 0, 'none', 'Flat, no lacquer'),
  chrome: f('Chrome', 1, .035, 0, 0, 0, 0, 'none', 'Mirror plating, tinted by the colour'),
  bare: f('Bare metal', 1, .3, 0, 0, 0, 0, 'brushed', 'Hand-finished aluminium, no paint'),
  carbon: f('Carbon', .35, .38, 1, .03, 0, 0, 'carbon', 'Woven fibre, tinted by the colour'),
  plaid: f('Plaid cloth', 0, .95, 0, 0, 0, 0, 'plaid', 'Tartan weave built on the colour'),
  leather: f('Leather', 0, .52, .12, .4, 0, 0, 'leather', 'Fine grain'),
  suede: f('Suede', 0, 1, 0, 0, 0, 0, 'suede', 'Soft nap, no shine'),
  wood: f('Varnished wood', 0, .5, 1, .05, 0, 0, 'wood', 'Laminated grain under varnish'),
};
const PAINT = ['gloss', 'metallic', 'pearl', 'candy', 'satin', 'matte', 'chrome', 'bare', 'carbon'], METAL = ['bare', 'chrome', 'satin', 'gloss', 'metallic', 'matte'];
// zone -> parts of the model it paints, finishes that make sense there
export const ZONES = {
  body: { label: 'Body', parts: ['body'], finishes: PAINT },
  accent: { label: 'Second colour', parts: [], finishes: PAINT },
  number: { label: 'Race number', parts: [] },
  wheels: { label: 'Wheels', parts: ['rims', 'spokes'], finishes: METAL },
  tyres: { label: 'Tyres', parts: ['tyres'] },
  bright: { label: 'Brightwork', parts: ['caps', 'badge', 'exhaust', 'polished'], finishes: METAL, hint: 'Hub caps, star, exhausts, dial rings' },
  dash: { label: 'Dashboard', parts: ['dash', 'alloy'], finishes: ['bare', 'satin', 'gloss', 'metallic', 'matte', 'carbon'] },
  steering: { label: 'Steering wheel', parts: ['wheelrim'], finishes: ['wood', 'leather', 'suede', 'gloss', 'carbon'] },
  seat: { label: 'Seat', parts: ['seat'], finishes: ['plaid', 'leather', 'suede'] },
  trim: { label: 'Seat trim', parts: ['leather'], finishes: ['leather', 'suede'], hint: 'Rolled edges and headrest' },
};
export const LAYOUT = { none: 'None', hood: 'Hood', stripe: 'Centre stripe', twin: 'Twin stripes', nose: 'Nose band', lower: 'Lower body', tail: 'Tail' };
const c = (s) => s.split('|').map((x) => { const [name, hex] = x.split('#'); return { name: name.trim(), hex: '#' + hex }; });
export const COLORS = {
  paint: c('Silver#c9cccd|Aluminium#d6d8d9|Slate#59616a|Graphite#2b2e32|Black#0b0c0d|White#eef0ee|Ivory#e8dcc0|Sand#b9a27c|Racing green#0b3b26|Sage#7f8f78|French blue#1c4f9c|Midnight#0c1836|Sky#8fb8d3|Petrol#0c4a55|Racing red#b0101a|Oxblood#4d0d14|Orange#e2611a|Racing yellow#f0c117|Bronze#8a5a33|Plum#3d1838'),
  metal: c('Steel#d5d7d9|Aluminium#c3c6c8|Titanium#8d8a86|Gunmetal#43474c|Black#111214|Gold#d9a94a|Bronze#8f6237|Copper#c4754d|Body silver#c9cccd|White#eef0ee|Red#b0101a|Yellow#f0c117'),
  trim: c('Navy#2c3e66|Slate blue#5b6f8f|Black#17181a|Charcoal#3a3c40|Oxblood#5a1519|Racing red#a01820|Tan#a0683a|Cognac#7a3f1c|Cream#d9c9a8|Forest#23402f|Grey#8c8f92|Mustard#b98a24'),
  wood: c('Walnut#6b3d1c|Beech#b07a42|Mahogany#5a2413|Ebony#241812|Black#141414|Tan#a0683a|Red#8f1a1c|Navy#22304f'),
};
export const paletteOf = (z) => ({ body: 'paint', accent: 'paint', wheels: 'metal', bright: 'metal', dash: 'metal', steering: 'wood', seat: 'trim', trim: 'trim' })[z];
const base = { body: ['metallic', '#c9cccd'], accent: ['gloss', '#b0101a', 'none'], number: { on: false, text: '18', disc: '#f4f3ee', ink: '#b8141c' }, wheels: ['satin', '#c3c6c8'], tyres: { wall: '#1b1c1d', band: 'none' }, bright: ['chrome', '#d5d7d9'], dash: ['bare', '#c3c6c8'], steering: ['wood', '#6b3d1c'], seat: ['plaid', '#5b6f8f'], trim: ['leather', '#17181a'] };
export const scheme = (over = {}) => structuredClone({ ...base, ...over });
const num = (text, disc = '#f4f3ee', ink = '#121314') => ({ on: true, text, disc, ink });
export const SCHEMES = [
  ['Racing colours', [
    ['Germany, silver', scheme({ number: num('18', '#f4f3ee', '#b8141c') })],
    ['Germany, white', scheme({ body: ['gloss', '#eef0ee'], number: num('8', '#eef0ee', '#b0101a'), seat: ['leather', '#17181a'] })],
    ['Italy, red', scheme({ body: ['gloss', '#b0101a'], number: num('4'), wheels: ['bare', '#d5d7d9'], seat: ['leather', '#7a3f1c'], trim: ['leather', '#7a3f1c'] })],
    ['France, blue', scheme({ body: ['gloss', '#1c4f9c'], number: num('32'), seat: ['leather', '#7a3f1c'], trim: ['leather', '#17181a'] })],
    ['Britain, green', scheme({ body: ['gloss', '#0b3b26'], number: num('7'), seat: ['leather', '#23402f'], trim: ['leather', '#17181a'], steering: ['wood', '#b07a42'] })],
    ['Belgium, yellow', scheme({ body: ['gloss', '#f0c117'], number: num('26'), seat: ['leather', '#17181a'] })],
    ['USA, white and blue', scheme({ body: ['gloss', '#eef0ee'], accent: ['gloss', '#1c4f9c', 'twin'], number: num('22'), seat: ['leather', '#2c3e66'] })],
  ]],
  ['Studio ideas', [
    ['Bare aluminium', scheme({ body: ['bare', '#d6d8d9'], seat: ['leather', '#a0683a'], trim: ['leather', '#7a3f1c'] })],
    ['Midnight pearl', scheme({ body: ['pearl', '#0c1836'], wheels: ['bare', '#d5d7d9'], seat: ['leather', '#d9c9a8'], trim: ['leather', '#7a3f1c'] })],
    ['Candy oxblood', scheme({ body: ['candy', '#8a0f1c'], bright: ['chrome', '#d9a94a'], wheels: ['satin', '#d9a94a'], seat: ['leather', '#d9c9a8'] })],
    ['Sky and orange', scheme({ body: ['gloss', '#8fb8d3'], accent: ['gloss', '#e2611a', 'stripe'], number: num('20'), seat: ['leather', '#17181a'] })],
    ['Matte graphite', scheme({ body: ['matte', '#2b2e32'], accent: ['gloss', '#f0c117', 'nose'], wheels: ['matte', '#111214'], bright: ['satin', '#43474c'], seat: ['suede', '#3a3c40'] })],
    ['Carbon hood', scheme({ body: ['metallic', '#59616a'], accent: ['carbon', '#3a3d42', 'hood'], wheels: ['satin', '#43474c'], dash: ['carbon', '#43474c'], steering: ['suede', '#141414'], seat: ['suede', '#17181a'] })],
    ['Ivory and petrol', scheme({ body: ['gloss', '#e8dcc0'], accent: ['metallic', '#0c4a55', 'lower'], seat: ['plaid', '#23402f'], tyres: { wall: '#1b1c1d', band: '#e8e4d8' } })],
  ]],
];
