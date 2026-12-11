// ------------------------------------------------------------------
// E-GOX SAMPLE KNOWLEDGE BASE
// A small, hand-written set of cards that the demo assistant can answer
// from. It is general educational content written for this prototype,
// not an official or verified source. Every answer cites its card.
// ------------------------------------------------------------------

export interface KnowledgeCard {
  id: string;
  title: string;
  keywords: string[];
  answer: string;
  link?: { label: string; to: string };
}

export const KB_NAME = 'E-GOX sample knowledge base';

export const KNOWLEDGE: KnowledgeCard[] = [
  {
    id: 'KB-01', title: 'What E-GOX is',
    keywords: ['egox', 'e-gox', 'platform', 'about', 'what is this', 'exchange', 'mission', 'purpose'],
    answer: 'E-GOX (Ethiopia Green Opportunity Exchange) is a prototype platform that makes environmental action visible and traceable. You can discover projects, see them on a map, follow individual trees through their QR identity, and ask climate questions. All records in this demo are fictional samples.',
    link: { label: 'Explore projects', to: '/projects' },
  },
  {
    id: 'KB-02', title: 'How trees store carbon',
    keywords: ['carbon', 'co2', 'sequestration', 'absorb', 'capture', 'offset', 'emissions', 'store', 'greenhouse'],
    answer: 'Trees take in carbon dioxide during photosynthesis and store the carbon in their wood, roots and the soil around them. A young seedling stores very little; most carbon is stored as the tree grows over many years. That is why survival and long-term monitoring matter more than the number of seedlings planted on one day.',
  },
  {
    id: 'KB-03', title: 'Why plant native species',
    keywords: ['native', 'indigenous', 'species', 'which tree', 'what tree', 'best tree', 'local trees', 'exotic', 'eucalyptus', 'choose'],
    answer: 'Native species are adapted to local rainfall, soils and altitude, so they often survive better and support local birds, bees and other wildlife. Examples in Ethiopia include Wanza (Cordia africana), Tid (Juniperus procera), Kosso (Hagenia abyssinica) and Zigba (Podocarpus falcatus). The right species still depends on the site, so local foresters and nurseries are the best guide.',
    link: { label: 'Browse the tree registry', to: '/trees' },
  },
  {
    id: 'KB-04', title: 'When to plant in Ethiopia',
    keywords: ['when', 'season', 'rainy', 'rain', 'kiremt', 'belg', 'month', 'time', 'plant', 'planting', 'best time'],
    answer: 'In much of the highlands, planting is timed to the main rainy season, Kiremt, roughly June to September, once the soil is properly wet. Some areas also get shorter Belg rains between about February and May. Lowland and pastoral areas follow different patterns, so local timing should always be confirmed with nearby farmers or agricultural offices.',
  },
  {
    id: 'KB-05', title: 'Caring for young seedlings',
    keywords: ['care', 'seedling', 'water', 'watering', 'mulch', 'survive', 'survival', 'protect', 'livestock', 'weed', 'maintain', 'die', 'dying'],
    answer: 'Most young trees are lost in their first dry season. Water them when rains stop, add mulch to keep soil moist, remove weeds around the base, and protect them from grazing livestock with fencing or thorny branches. Checking on tagged trees and replacing losses is what turns planting into a forest.',
  },
  {
    id: 'KB-06', title: 'Soil erosion and terraces',
    keywords: ['erosion', 'soil', 'terrace', 'terraces', 'bund', 'bunds', 'slope', 'hillside', 'runoff', 'landslide', 'degradation', 'degraded', 'farm', 'farmland', 'prevent', 'stop'],
    answer: 'On steep highland slopes, heavy rain can wash fertile topsoil away. Stone or soil bunds built along the contour slow runoff so water soaks in, and grasses or trees planted on the bunds hold them in place. Over a few seasons, terraces can rebuild soil and improve harvests.',
  },
  {
    id: 'KB-07', title: "Ethiopia's traditional climate zones",
    keywords: ['zone', 'zones', 'altitude', 'elevation', 'kolla', 'dega', 'woina', 'weyna', 'wurch', 'highland', 'lowland', 'temperature', 'climate zone'],
    answer: 'Ethiopians traditionally describe climate by altitude: Kolla is hot lowland (roughly below 1,500 m), Woina Dega is the temperate midland (about 1,500 to 2,300 m), Dega is cool highland (about 2,300 to 3,200 m), and Wurch is the cold alpine zone above that. The boundaries are approximate, but they help decide which crops and trees suit a place.',
  },
  {
    id: 'KB-08', title: 'Church forests',
    keywords: ['church', 'churches', 'church forest', 'orthodox', 'sacred', 'monastery', 'forest patch'],
    answer: 'In parts of the northern highlands, small patches of native forest survive around Ethiopian Orthodox churches, protected by local communities for generations. These church forests act as refuges for native trees and seeds. Connecting them with planted corridors helps birds, pollinators and seeds move across farmland.',
    link: { label: 'See the Gondar corridors project', to: '/projects/gondar-church-forests' },
  },
  {
    id: 'KB-09', title: 'Agroforestry and shade coffee',
    keywords: ['agroforestry', 'coffee', 'shade', 'farm', 'farmer', 'farming', 'crops', 'income', 'jimma', 'birbira'],
    answer: 'Agroforestry means growing trees together with crops or livestock. Arabica coffee is native to the forests of south-west Ethiopia and grows well under shade trees such as Birbira (Millettia ferruginea). The trees protect soil and moisture, and farmers gain fruit, fodder, honey or timber alongside their main crop.',
    link: { label: 'See the Jimma coffee project', to: '/projects/jimma-coffee-forest' },
  },
  {
    id: 'KB-10', title: 'The Green Legacy Initiative',
    keywords: ['green legacy', 'legacy', 'national', 'government', 'campaign', 'billion', 'initiative'],
    answer: "The Green Legacy Initiative is Ethiopia's national tree-planting campaign, launched in 2019, which organises mass planting during the rainy season. E-GOX does not hold verified national figures, so for official numbers please check the Government of Ethiopia's own announcements.",
  },
  {
    id: 'KB-11', title: 'Clean cookstoves',
    keywords: ['stove', 'stoves', 'cookstove', 'cooking', 'firewood', 'charcoal', 'fuel', 'smoke', 'energy', 'clean energy'],
    answer: 'Many households cook with firewood or charcoal on open fires. Efficient cookstoves burn less fuel for the same cooking, which reduces pressure on nearby woodland and cuts indoor smoke that harms health.',
    link: { label: 'See the Hawassa stoves project', to: '/projects/hawassa-clean-cooking' },
  },
  {
    id: 'KB-12', title: 'How tree QR identities work',
    keywords: ['qr', 'code', 'scan', 'identity', 'tag', 'label', 'id', 'track', 'trace', 'traceable', 'profile'],
    answer: 'Every tree in E-GOX gets an ID such as EGX-T-0001 and a QR code. Scanning it opens the tree\'s profile: species, planting date, location, contributor and every monitoring visit. Each visit gets a fingerprint chained to the one before, so changes to past records are visible.',
    link: { label: 'Open a sample tree', to: '/trees/EGX-T-0001' },
  },
  {
    id: 'KB-13', title: 'How to take part',
    keywords: ['volunteer', 'contribute', 'help', 'join', 'participate', 'donate', 'support', 'get involved', 'how can i'],
    answer: 'In this prototype you can open any project and log a contribution, such as seedlings planted or volunteer hours, and it appears in that project\'s public log. In a real deployment, contributions would be confirmed by the project steward before being published.',
    link: { label: 'Find a project', to: '/projects' },
  },
  {
    id: 'KB-14', title: 'Climate change in Ethiopia',
    keywords: ['climate change', 'drought', 'droughts', 'flood', 'floods', 'warming', 'impact', 'impacts', 'effects', 'weather', 'risk'],
    answer: 'Most farming in Ethiopia depends on rain, so changes in when and how much it rains affect food and income directly. Droughts hit lowland and pastoral communities hard, while intense rains can cause floods and erosion in the highlands. Restoring tree cover, soils and wetlands helps landscapes hold water and recover faster.',
  },
  {
    id: 'KB-15', title: 'Tree survival rate',
    keywords: ['survival rate', 'rate', 'alive', 'lost', 'mortality', 'monitoring', 'measure', 'success'],
    answer: 'Survival rate is the share of planted trees still alive after a set time, often checked after the first dry season and again after a few years. A project that plants fewer trees but keeps most of them alive usually does more good than one that plants many and loses most.',
  },
  {
    id: 'KB-16', title: 'Why trees matter',
    keywords: ['important', 'importance', 'benefit', 'benefits', 'why trees', 'matter', 'value', 'good for'],
    answer: 'Trees hold soil in place, help rain soak into the ground, cool the land with shade, store carbon and give homes to wildlife. For many families they also provide fruit, fodder, firewood, timber and honey, so healthy tree cover supports both the land and livelihoods.',
  },
  {
    id: 'KB-17', title: 'Why wetlands matter',
    keywords: ['wetland', 'wetlands', 'lake', 'river', 'water', 'tana', 'gambela', 'baro', 'marsh', 'watershed'],
    answer: 'Wetlands store water in wet seasons and release it slowly, filter sediment, and support fish and birds. Protecting the vegetation along lakes and rivers, such as around Lake Tana or the Baro River, keeps water cleaner and reduces silt.',
    link: { label: 'Open the climate map', to: '/map' },
  },
];
