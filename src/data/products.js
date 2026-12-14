export const categories = [
  { id: 'whey', title: 'Whey Protein', lines: ['Whey', 'Protein'], image: 'premium-whey' },
  { id: 'performance', title: 'Creatine & Pre-Workout', lines: ['Creatine &', 'Pre-Workout'], image: 'creatine' },
  { id: 'mass', title: 'Mass Gainers', lines: ['Mass', 'Gainers'], image: 'mass-gainer' },
  { id: 'recovery', title: 'Vitamins & Recovery', lines: ['Vitamins &', 'Recovery'], image: 'multivitamin' },
  { id: 'accessories', title: 'Fitness Accessories', lines: ['Fitness', 'Accessories'], image: 'shaker' },
  { id: 'bars', title: 'Protein Bars', lines: ['Protein', 'Bars'], image: 'bar-pack' },
  { id: 'plant', title: 'Plant Protein', image: 'plant-protein', rack: 'whey' },
]

export const sections = categories.slice(0, 5)
export const categoryNames = Object.fromEntries(categories.map(c => [c.id, c.title]))

const catalog = [
  {
    id: 'premium-whey', title: 'Premium Whey Protein', category: 'whey', size: '1 kg', price: 2499,
    type: 'tub', color: '#c0ff00', label: ['WHEY', 'PROTEIN', 'PREMIUM'],
    flavors: ['Rich Chocolate', 'Vanilla', 'Strawberry'],
    description: 'A smooth blend of whey concentrate and isolate with 24 g of protein per serving. Mix with cold water or milk for a creamy post-workout shake.',
  },
  {
    id: 'whey-isolate', title: 'Whey Isolate', category: 'whey', size: '1 kg', price: 3299,
    type: 'tub', color: '#62dafa', label: ['WHEY', 'ISOLATE', '100% PURE'],
    flavors: ['Vanilla', 'Belgian Chocolate', 'Mango'],
    description: 'A light, easy-mixing whey isolate with 26 g of protein per serving. A clean finish and a subtle sweetness make it a great base for smoothies.',
  },
  {
    id: 'chocolate-whey', title: 'Chocolate Whey', category: 'whey', size: '2 kg', price: 4499,
    type: 'tub', color: '#ec9b62', label: ['WHEY', 'PROTEIN', 'CHOCOLATE'],
    flavors: ['Double Chocolate', 'Chocolate Brownie'],
    description: 'A rich cocoa whey blend in our larger 2 kg tub. Add a scoop to cold milk, overnight oats or your favourite banana smoothie.',
  },
  {
    id: 'plant-protein', title: 'Plant Protein', category: 'plant', size: '1 kg', price: 1999,
    type: 'tub', color: '#68de95', label: ['PLANT', 'PROTEIN', 'VEGAN'],
    flavors: ['Chocolate', 'Vanilla Chai'],
    description: 'A dairy-free blend of pea and brown rice protein. The mild flavour and fine texture work well in shakes, oats and pancakes.',
  },
  {
    id: 'mass-gainer', title: 'Mass Gainer', category: 'mass', size: '3 kg', price: 2199,
    type: 'tub', color: '#ff6331', label: ['MASS', 'GAINER', 'HIGH CALORIE'],
    flavors: ['Chocolate Fudge', 'Banana', 'Vanilla'],
    description: 'A full-bodied blend of protein, oats and carbohydrates for higher-calorie shakes. Blend with milk and ice for a thick, satisfying texture.',
  },
  {
    id: 'lean-gainer', title: 'Lean Mass Gainer', category: 'mass', size: '1 kg', price: 1299,
    type: 'tub', color: '#ffb224', label: ['MASS', 'GAINER', 'LEAN'],
    flavors: ['Vanilla', 'Chocolate'],
    description: 'A lighter gainer blend pairing whey with oat flour and complex carbohydrates. A convenient way to add protein and calories between meals.',
  },
  {
    id: 'creatine', title: 'Creatine Monohydrate', category: 'performance', size: '250 g', price: 899,
    type: 'jar', color: '#28bcff', label: ['CREATINE', 'MONOHYDRATE'],
    flavors: ['Unflavoured', 'Blue Raspberry', 'Lemon'],
    description: 'Finely milled creatine monohydrate in a compact 250 g jar. The unflavoured option blends easily into your usual shake or water.',
  },
  {
    id: 'pre-workout', title: 'Pre-Workout', category: 'performance', size: '300 g', price: 1299,
    type: 'jar', color: '#ff525e', label: ['PRE', 'WORKOUT'],
    flavors: ['Fruit Punch', 'Watermelon', 'Blue Raspberry'],
    description: 'A bright, fruit-flavoured pre-training mix with citrulline, beta-alanine and caffeine. Contains caffeine and is intended for adults.',
  },
  {
    id: 'bcaa', title: 'BCAA', category: 'recovery', size: '250 g', price: 1099,
    type: 'jar', color: '#d294ff', label: ['BCAA', '2:1:1 BLEND'],
    flavors: ['Watermelon', 'Green Apple'],
    description: 'A refreshing blend of leucine, isoleucine and valine in a 2:1:1 ratio. Mix with chilled water for a fruity training drink.',
  },
  {
    id: 'eaa', title: 'EAA', category: 'recovery', size: '300 g', price: 1399,
    type: 'jar', color: '#3ee0cf', label: ['EAA', 'ESSENTIALS'],
    flavors: ['Tropical Punch', 'Lime'],
    description: 'All nine essential amino acids in a light, citrus-forward drink mix. A refreshing choice during or after a workout.',
  },
  {
    id: 'multivitamin', title: 'Multivitamin', category: 'recovery', size: '60 tablets', price: 599,
    type: 'bottle', color: '#ffbe23', label: ['MULTI', 'VITAMIN', 'DAILY'],
    description: 'A compact daily multivitamin with a blend of vitamins and minerals. Each resealable bottle contains 60 easy-to-carry tablets.',
  },
  {
    id: 'omega-3', title: 'Omega 3', category: 'recovery', size: '60 capsules', price: 699,
    type: 'bottle', color: '#74cfff', label: ['OMEGA', 'FISH OIL', '3'],
    description: 'A 60-capsule bottle of fish oil containing the omega-3 fatty acids EPA and DHA. Each portion is packaged in a smooth softgel.',
  },
  {
    id: 'protein-bar', title: 'Protein Bar', category: 'bars', size: '1 bar', price: 99,
    type: 'bar', color: '#baff32', label: ['PROTEIN', 'BAR'],
    flavors: ['Chocolate Peanut', 'Salted Caramel'],
    description: 'A soft, chewy bar with a crunchy centre and 12 g of protein. Slip one into your bag for a snack between sessions.',
  },
  {
    id: 'bar-pack', title: 'Protein Bar Pack', category: 'bars', size: '6 bars', price: 499,
    type: 'pack', color: '#ffa556', label: ['PROTEIN', 'BAR PACK'],
    flavors: ['Chocolate Peanut', 'Salted Caramel', 'Assorted'],
    description: 'A box of six individually wrapped protein bars. Stock up on your favourite flavour or get both with the assorted pack.',
  },
  {
    id: 'shaker', title: 'Shaker Bottle', category: 'accessories', size: '700 ml', price: 299,
    type: 'shaker', color: '#bdff00', label: ['MUSCLE', 'UP'],
    description: 'A 700 ml matte black shaker with a secure flip cap and a removable mixing grid. The wide opening makes it easy to fill and clean.',
  },
  {
    id: 'gloves', title: 'Gym Gloves', category: 'accessories', size: '1 pair', price: 499,
    type: 'gloves', color: '#baff22', label: ['GYM', 'GLOVES'],
    description: 'A pair of adjustable fingerless training gloves with breathable mesh, padded palms and a wraparound wrist strap. One flexible fit.',
  },
]

export const products = catalog.map(item => ({
  flavors: [],
  ...item,
  name: 'Muscle Up ' + item.title,
  image: '/assets/products/' + item.id + '.svg',
}))

export const productById = Object.fromEntries(products.map(product => [product.id, product]))
export const rupees = amount => '₹' + amount.toLocaleString('en-IN')
