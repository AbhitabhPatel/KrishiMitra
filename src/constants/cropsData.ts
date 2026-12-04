import {
  CropEncyclopediaItem,
  GovernmentSchemeItem,
  MandiPriceItem,
  ActionPlanTask,
  CalendarTask,
  WeatherData,
  FarmingHistoryItem,
  CropScanReport,
} from '../types';

export const CROPS_ENCYCLOPEDIA: CropEncyclopediaItem[] = [
  {
    id: 'wheat',
    name: 'Wheat',
    hindiName: 'गेहूं (Kanak)',
    botanicalName: 'Triticum aestivum',
    category: 'Cereal',
    season: 'Rabi',
    durationDays: '120 - 145 Days',
    suitableSoil: 'Well-drained fertile loamy & alluvial soil (pH 6.0 - 7.5)',
    climate: 'Cool winter climate during growth, warm dry weather at grain ripening (12°C to 25°C)',
    waterRequirement: '4-6 Irrigations (Crown Root CRI, Tillering, Jointing, Flowering, Milk, Dough)',
    nutrientRequirement: 'N:P:K = 120:60:40 kg/ha + 25 kg Zinc Sulfate',
    commonDiseases: ['Yellow Stripe Rust', 'Brown Rust', 'Loose Smut', 'Karnal Bunt', 'Powdery Mildew'],
    expectedYield: '18 - 25 Quintals / Acre (under high management)',
    description: 'Wheat is the premier staple food crop of northern India. Timing of first irrigation at Crown Root Initiation (21 DAS) is critical.',
    agronomyTips: [
      'Perform seed treatment with Carbendazim @ 2g/kg or Trichoderma viride @ 5g/kg.',
      'Maintain seed depth at 4-5 cm to ensure strong crown root anchorage.',
      'Top dress remaining nitrogen before heading; avoid late nitrogen to limit lodging.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=700&auto=format&fit=crop&q=80',
  },
  {
    id: 'rice-paddy',
    name: 'Paddy / Rice',
    hindiName: 'धान (Dhan)',
    botanicalName: 'Oryza sativa',
    category: 'Cereal',
    season: 'Kharif',
    durationDays: '115 - 150 Days',
    suitableSoil: 'Heavy clay loam or silty clay soils capable of retaining water',
    climate: 'Hot and humid climate (20°C to 38°C), prolonged sunshine during ripening',
    waterRequirement: 'Continuous shallow submergence (2-5 cm) from transplanting till grain hardening (1200-1500 mm)',
    nutrientRequirement: 'N:P:K = 100:50:50 kg/ha + 25 kg Zinc Sulfate',
    commonDiseases: ['Bacterial Leaf Blight (BLB)', 'Rice Blast (Pyricularia)', 'Sheath Blight', 'Brown Plant Hopper (BPH)'],
    expectedYield: '22 - 32 Quintals / Acre',
    description: 'India\'s largest Kharif staple. Direct Seeded Rice (DSR) or alternate wetting and drying (AWD) saves 30% water.',
    agronomyTips: [
      'Transplant 21-25 day old seedlings with 2-3 seedlings per hill at 20x15 cm spacing.',
      'Apply basal fertilizer before final puddling to minimize nutrient leach.',
      'Drain water completely 10-12 days before anticipated harvest.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1536766820879-059fec98ec0a?w=700&auto=format&fit=crop&q=80',
  },
  {
    id: 'cotton',
    name: 'Cotton',
    hindiName: 'कपास (Narma)',
    botanicalName: 'Gossypium hirsutum',
    category: 'Cash Crop',
    season: 'Kharif',
    durationDays: '160 - 190 Days',
    suitableSoil: 'Deep black cotton soil (Regur) or fertile alluvial loam with good drainage',
    climate: 'Warm and subtropical (21°C to 35°C), requires at least 180-200 frost-free days',
    waterRequirement: '700 - 1100 mm; drip irrigation recommended for 40% higher boll retention',
    nutrientRequirement: 'N:P:K = 120:60:60 kg/ha with boron and magnesium foliar sprays',
    commonDiseases: ['Pink Bollworm', 'Whitefly', 'Cotton Leaf Curl Virus (CLCuV)', 'Bacterial Blight'],
    expectedYield: '10 - 15 Quintals / Acre (Kapas)',
    description: 'The white gold of Indian agriculture. Critical monitoring of sucking pests and pink bollworm traps ensures optimal boll weight.',
    agronomyTips: [
      'Install 4-5 pheromone traps per acre for pink bollworm monitoring.',
      'Foliar spray of 1% Magnesium Sulfate + 1% Urea at flowering to prevent leaf reddening.',
      'Never allow standing water at square and boll formation stages.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1605000797499-95a51c5269ae?w=700&auto=format&fit=crop&q=80',
  },
  {
    id: 'mustard',
    name: 'Mustard',
    hindiName: 'सरसों / राई',
    botanicalName: 'Brassica juncea',
    category: 'Oilseed',
    season: 'Rabi',
    durationDays: '110 - 130 Days',
    suitableSoil: 'Light to heavy sandy loam, adaptable to marginal soils',
    climate: 'Cool and dry climate during vegetative phase; requires 15°C - 25°C',
    waterRequirement: 'Low: 2-3 Irrigations (pre-flowering and siliqua formation stage)',
    nutrientRequirement: 'N:P:K = 80:40:40 kg/ha + 20 kg Elemental Sulfur',
    commonDiseases: ['Mustard Aphid (Lipaphis erysimi)', 'White Rust', 'Alternaria Blight', 'Downy Mildew'],
    expectedYield: '8 - 12 Quintals / Acre',
    description: 'Crucial edible oilseed crop. Highly responsive to Sulfur application which boosts oil percentage by 3-5%.',
    agronomyTips: [
      'Sulfur application @ 20 kg/ha directly increases oil content and cold resistance.',
      'Scout for aphid colonies on flower racemes during cloudy January weather.',
      'Thinning at 15-20 DAS to maintain single plant distance of 10-12 cm.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1508780709619-79562169bc64?w=700&auto=format&fit=crop&q=80',
  },
  {
    id: 'chickpea',
    name: 'Chickpea / Gram',
    hindiName: 'चना (Desi / Kabuli)',
    botanicalName: 'Cicer arietinum',
    category: 'Pulse',
    season: 'Rabi',
    durationDays: '110 - 135 Days',
    suitableSoil: 'Sandy loam to clay loam with good aeration, sensitive to saline soils',
    climate: 'Cool dry weather during growth; bright sunshine at flowering (15°C - 25°C)',
    waterRequirement: 'Minimal: 1-2 Irrigations (branching and pod development); excess water causes wilt',
    nutrientRequirement: 'N:P:K = 20:50:20 kg/ha (Symbiotic Rhizobium fixes nitrogen)',
    commonDiseases: ['Fusarium Wilt', 'Ascochyta Blight', 'Gram Pod Borer (Helicoverpa armigera)'],
    expectedYield: '7 - 11 Quintals / Acre',
    description: 'India produces over 70% of world chickpea. Leguminous crop enriching soil with 30-40 kg atmospheric nitrogen per hectare.',
    agronomyTips: [
      'Inoculate seeds with Rhizobium culture and Phosphate Solubilizing Bacteria (PSB).',
      'Nipping/topping of terminal shoots at 35-40 DAS increases lateral branching.',
      'Avoid irrigation at peak flowering to prevent excessive vegetative drop.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1515543237350-b3eea1ec8082?w=700&auto=format&fit=crop&q=80',
  },
  {
    id: 'tomato',
    name: 'Tomato',
    hindiName: 'टमाटर',
    botanicalName: 'Solanum lycopersicum',
    category: 'Vegetable',
    season: 'Annual',
    durationDays: '90 - 120 Days',
    suitableSoil: 'Rich loam with plenty of organic matter, pH 6.0 - 7.0',
    climate: 'Warm season crop (20°C - 28°C), sensitive to frost and waterlogging',
    waterRequirement: 'Frequent light irrigations; drip with fertigation gives 300% yield gain',
    nutrientRequirement: 'N:P:K = 150:100:120 kg/ha with calcium nitrate to prevent blossom end rot',
    commonDiseases: ['Early Blight (Alternaria)', 'Late Blight', 'Tomato Leaf Curl Virus', 'Fruit Borer'],
    expectedYield: '180 - 280 Quintals / Acre',
    description: 'High-value commercial vegetable. Staking with bamboo sticks and pruning suckers increases fruit grade and prevents ground rot.',
    agronomyTips: [
      'Spray Calcium Nitrate @ 5g/L during fruit set to prevent blossom end rot.',
      'Use yellow sticky traps @ 10/acre for whitefly vector management.',
      'Mulch with 25-micron silver-black plastic sheet to save moisture.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=700&auto=format&fit=crop&q=80',
  }
];

export const GOVERNMENT_SCHEMES: GovernmentSchemeItem[] = [
  {
    id: 'pm-kisan',
    name: 'PM-KISAN Samman Nidhi',
    shortName: 'PM-KISAN',
    hindiName: 'प्रधानमंत्री किसान सम्मान निधि योजना',
    category: 'Direct Income',
    eligibility: [
      'All landholding farmer families with cultivable landholding in their names.',
      'Aadhaar seeded active bank account is mandatory.',
      'Excludes institutional landholders, constitutional post holders, and income tax payees.'
    ],
    benefits: '₹6,000 per year transferred directly to bank account in 3 equal installments of ₹2,000 every 4 months.',
    requiredDocuments: [
      'Aadhaar Card',
      'Land Ownership Documents (Khatauni / Khasra / Jamabandi / 7/12 Extract)',
      'Bank Account Passbook with IFSC',
      'Active Mobile Number linked with Aadhaar'
    ],
    documentsRequired: [
      'Aadhaar Card',
      'Land Ownership Documents (Khatauni / Khasra / Jamabandi / 7/12 Extract)',
      'Bank Account Passbook with IFSC',
      'Active Mobile Number linked with Aadhaar'
    ],
    officialLink: 'https://pmkisan.gov.in',
    officialUrl: 'https://pmkisan.gov.in',
    bookmarked: true,
  },
  {
    id: 'pmfby',
    name: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
    shortName: 'PMFBY',
    hindiName: 'प्रधानमंत्री फसल बीमा योजना',
    category: 'Insurance',
    eligibility: [
      'All farmers growing notified crops in notified areas, including sharecroppers and tenant farmers.',
      'Applicable for both loanee (KCC) and non-loanee farmers.'
    ],
    benefits: 'Comprehensive crop insurance against natural perils (drought, flood, unseasonal rain, pests). Farmer pays nominal premium: 2% for Kharif, 1.5% for Rabi, 5% for commercial/horticulture.',
    requiredDocuments: [
      'Land Possession Certificate / Land Revenue Receipt',
      'Sowing Certificate / Declaration from Patwari or Sarpanch',
      'Bank Account Passbook copy',
      'Aadhaar Card'
    ],
    documentsRequired: [
      'Land Possession Certificate / Land Revenue Receipt',
      'Sowing Certificate / Declaration from Patwari or Sarpanch',
      'Bank Account Passbook copy',
      'Aadhaar Card'
    ],
    officialLink: 'https://pmfby.gov.in',
    officialUrl: 'https://pmfby.gov.in',
    bookmarked: true,
  },
  {
    id: 'kcc',
    name: 'Kisan Credit Card (KCC)',
    shortName: 'Kisan Credit Card',
    hindiName: 'किसान क्रेडिट कार्ड योजना',
    category: 'Credit',
    eligibility: [
      'Individual/joint farmers, owner cultivators, tenant farmers, oral lessees, and sharecroppers.',
      'Also extends to animal husbandry, dairy, and fisheries farmers.'
    ],
    benefits: 'Short term institutional credit up to ₹3,00,000 at highly subsidized effective interest rate of 4% per annum (upon timely repayment). Includes collateral-free loan up to ₹1.60 Lakh.',
    requiredDocuments: [
      'Application Form from bank',
      'Identity Proof (Aadhaar/Voter ID)',
      'Land Records verified by Revenue Authority',
      'Crop cultivation plan / record of rights'
    ],
    documentsRequired: [
      'Application Form from bank',
      'Identity Proof (Aadhaar/Voter ID)',
      'Land Records verified by Revenue Authority',
      'Crop cultivation plan / record of rights'
    ],
    officialLink: 'https://agricoop.nic.in',
    officialUrl: 'https://agricoop.nic.in',
    bookmarked: false,
  },
  {
    id: 'soil-health-card',
    name: 'Soil Health Card Scheme',
    shortName: 'Soil Health Card',
    hindiName: 'मृदा स्वास्थ्य कार्ड योजना',
    category: 'Seeds/Fertilizer',
    eligibility: [
      'All farmers across all states and union territories.',
      'Field soil sample tested every 3 years.'
    ],
    benefits: 'Free detailed diagnostic report covering 12 soil parameters (N, P, K, S, Zn, Fe, Cu, Mn, Bo, pH, EC, OC) with custom dosage advice to save fertilizer cost by up to 25%.',
    requiredDocuments: [
      'Farmer Name and Mobile Number',
      'Khasra/Survey Number of the field sample point'
    ],
    documentsRequired: [
      'Farmer Name and Mobile Number',
      'Khasra/Survey Number of the field sample point'
    ],
    officialLink: 'https://soilhealth.dac.gov.in',
    officialUrl: 'https://soilhealth.dac.gov.in',
    bookmarked: false,
  },
  {
    id: 'pm-kusum',
    name: 'PM-KUSUM Solar Pump Scheme',
    shortName: 'PM-KUSUM',
    hindiName: 'प्रधानमंत्री कुसुम योजना (सोलर पंप)',
    category: 'Irrigation',
    eligibility: [
      'Individual farmers, cooperatives, panchayats, Farmer Producer Organizations (FPOs).',
      'Farmers having grid-connected or diesel agricultural pumps.'
    ],
    benefits: 'Up to 60% financial subsidy on standalone solar agriculture pumps (3 HP to 10 HP), eliminating diesel fuel cost and grid dependency.',
    requiredDocuments: [
      'Aadhaar Card',
      'Land documents showing ownership and water source',
      'Bank Account Details',
      'Electricity bill (if grid-connected pump replacement)'
    ],
    documentsRequired: [
      'Aadhaar Card',
      'Land documents showing ownership and water source',
      'Bank Account Details',
      'Electricity bill (if grid-connected pump replacement)'
    ],
    officialLink: 'https://pmkusum.mnre.gov.in',
    officialUrl: 'https://pmkusum.mnre.gov.in',
    bookmarked: false,
  },
  {
    id: 'smam-subsidy',
    name: 'Sub-Mission on Agricultural Mechanization (SMAM)',
    shortName: 'SMAM Mechanization',
    hindiName: 'कृषि यंत्रीकरण उप-अभियान',
    category: 'Mechanization',
    eligibility: [
      'Small, marginal, SC/ST, women, and general category farmers.',
      'Custom Hiring Centers (CHCs) and individual machinery purchase.'
    ],
    benefits: '40% to 50% capital subsidy on tractors, rotavators, laser land levelers, zero-till seed drills, happy seeders, and power tillers.',
    requiredDocuments: [
      'Aadhaar Card',
      'Ration Card / Caste certificate (if claiming affirmative category subsidy)',
      'Land Record (Khatauni)',
      'Bank details and quotation of selected machinery'
    ],
    documentsRequired: [
      'Aadhaar Card',
      'Ration Card / Caste certificate (if claiming affirmative category subsidy)',
      'Land Record (Khatauni)',
      'Bank details and quotation of selected machinery'
    ],
    officialLink: 'https://agrimachinery.nic.in',
    officialUrl: 'https://agrimachinery.nic.in',
    bookmarked: false,
  }
];

export const MANDI_PRICES: MandiPriceItem[] = [
  {
    id: 'm1',
    commodity: 'Wheat (Sharbati / HD 3086)',
    variety: 'Dara / Medium',
    mandi: 'Khanna APMC',
    district: 'Ludhiana',
    state: 'Punjab',
    minPrice: 2350,
    maxPrice: 2580,
    modalPrice: 2465,
    msp: 2275,
    priceChange: 35,
    trend: 'up',
    date: 'Today',
    bestTimeToSellAdvice: 'Demand from private flour millers is buoyant; holding 40% stock for late season offers ₹80-120/Qtl premium.',
    unit: '₹ / Quintal',
  },
  {
    id: 'm2',
    commodity: 'Paddy (Basmati 1121)',
    variety: 'PB 1121 Paddy',
    mandi: 'Karnal Mandi',
    district: 'Karnal',
    state: 'Haryana',
    minPrice: 3800,
    maxPrice: 4250,
    modalPrice: 4120,
    msp: 2320,
    priceChange: 80,
    trend: 'up',
    date: 'Today',
    bestTimeToSellAdvice: 'Export demand to Gulf countries is firm. Excellent window to sell 60% of harvested stock.',
    unit: '₹ / Quintal',
  },
  {
    id: 'm3',
    commodity: 'Cotton (Kapas)',
    variety: 'Medium Staple',
    mandi: 'Rajkot APMC',
    district: 'Rajkot',
    state: 'Gujarat',
    minPrice: 6800,
    maxPrice: 7450,
    modalPrice: 7210,
    msp: 7121,
    priceChange: -25,
    trend: 'down',
    date: 'Today',
    bestTimeToSellAdvice: 'Spinning mills are currently purchasing in tranches. Sell only if moisture is below 8%.',
    unit: '₹ / Quintal',
  },
  {
    id: 'm4',
    commodity: 'Mustard (Sarson)',
    variety: 'Black Mustard',
    mandi: 'Alwar APMC',
    district: 'Alwar',
    state: 'Rajasthan',
    minPrice: 5350,
    maxPrice: 5720,
    modalPrice: 5580,
    msp: 5650,
    priceChange: 45,
    trend: 'up',
    date: 'Today',
    bestTimeToSellAdvice: 'Crushers are offering premium for >40% oil content. Price hovering near MSP; safe to sell in lots.',
    unit: '₹ / Quintal',
  },
  {
    id: 'm5',
    commodity: 'Gram / Desi Chana',
    variety: 'Chana Desi',
    mandi: 'Indore Mandi',
    district: 'Indore',
    state: 'Madhya Pradesh',
    minPrice: 5600,
    maxPrice: 6150,
    modalPrice: 5920,
    msp: 5440,
    priceChange: 60,
    trend: 'up',
    date: 'Today',
    bestTimeToSellAdvice: 'Festive buffer procurement active. Strong pricing above government MSP.',
    unit: '₹ / Quintal',
  },
  {
    id: 'm6',
    commodity: 'Soybean',
    variety: 'Yellow Soybean',
    mandi: 'Latur APMC',
    district: 'Latur',
    state: 'Maharashtra',
    minPrice: 4200,
    maxPrice: 4680,
    modalPrice: 4490,
    msp: 4892,
    priceChange: -15,
    trend: 'down',
    date: 'Today',
    bestTimeToSellAdvice: 'Market rate slightly below MSP; recommend registering at government procurement centers (NAFED).',
    unit: '₹ / Quintal',
  },
  {
    id: 'm7',
    commodity: 'Tomato',
    variety: 'Hybrid F1',
    mandi: 'Kolar APMC',
    district: 'Kolar',
    state: 'Karnataka',
    minPrice: 1200,
    maxPrice: 1850,
    modalPrice: 1550,
    msp: 0,
    priceChange: 120,
    trend: 'up',
    date: 'Today',
    bestTimeToSellAdvice: 'Daily arrivals down by 15%; prices rising. Grade fruits into crates to maximize realizations.',
    unit: '₹ / Quintal',
  },
  {
    id: 'm8',
    commodity: 'Potato',
    variety: 'Jyoti / Pukhraj',
    mandi: 'Agra Mandi',
    district: 'Agra',
    state: 'Uttar Pradesh',
    minPrice: 1100,
    maxPrice: 1450,
    modalPrice: 1320,
    msp: 0,
    priceChange: 10,
    trend: 'stable',
    date: 'Today',
    bestTimeToSellAdvice: 'Cold storage loading is steady. Monitor local depot clearance before dispatch.',
    unit: '₹ / Quintal',
  }
];

export const DEFAULT_WEATHER_DATA: WeatherData = {
  location: 'Ludhiana, Punjab',
  currentTemp: 28,
  feelsLike: 29,
  condition: 'Clear & Sunny',
  humidity: 58,
  rainProbability: 10,
  windSpeed: 11,
  uvIndex: 6,
  sunrise: '06:18 AM',
  sunset: '06:34 PM',
  agroAdvice: 'Optimal weather window for field operations. Low humidity and mild wind make the next 48 hours ideal for fertilizer top-dressing and bio-pesticide spray.',
  dailyForecast: [
    { day: 'Today', date: '20 Sep', tempMax: 31, tempMin: 19, condition: 'Sunny', icon: 'Sun', rainProbability: 10, humidity: 58, windSpeed: 11 },
    { day: 'Tomorrow', date: '21 Sep', tempMax: 32, tempMin: 20, condition: 'Mostly Sunny', icon: 'Sun', rainProbability: 15, humidity: 62, windSpeed: 12 },
    { day: 'Tue', date: '22 Sep', tempMax: 30, tempMin: 21, condition: 'Partly Cloudy', icon: 'CloudSun', rainProbability: 25, humidity: 68, windSpeed: 14 },
    { day: 'Wed', date: '23 Sep', tempMax: 29, tempMin: 19, condition: 'Scattered Clouds', icon: 'Cloud', rainProbability: 30, humidity: 70, windSpeed: 16 },
    { day: 'Thu', date: '24 Sep', tempMax: 28, tempMin: 18, condition: 'Light Breezy', icon: 'Wind', rainProbability: 20, humidity: 64, windSpeed: 18 },
    { day: 'Fri', date: '25 Sep', tempMax: 30, tempMin: 19, condition: 'Clear Sky', icon: 'Sun', rainProbability: 10, humidity: 55, windSpeed: 10 },
    { day: 'Sat', date: '26 Sep', tempMax: 32, tempMin: 20, condition: 'Sunny', icon: 'Sun', rainProbability: 10, humidity: 52, windSpeed: 9 }
  ],
 
  alerts: [
    'No severe weather warning in your district. Morning dew will evaporate by 8:30 AM.'
  ],

  forecast: [],
};

export const DEFAULT_ACTION_PLANS: ActionPlanTask[] = [
  {
    id: 'act-1',
    title: 'Schedule Crown Root Irrigation',
    category: 'Irrigation',
    priority: 'High',
    status: 'Recommended',
    icon: 'Droplets',
    shortSummary: 'Soil moisture is dipping; crown root initiation stage requires immediate moisture for tiller development.',
    reason: 'Wheat at the 21-25 DAS (Days After Sowing) stage forms crown roots that determine the number of fertile tillers.',
    scientificExplanation: 'Crown root initiation (CRI) is the most critical moisture-sensitive stage. Water stress at CRI reduces root depth and decreases ear-bearing tillers by up to 35%.',
    recommendedAction: 'Provide a light, uniform irrigation (5-6 cm depth) using border-strip or sprinkler methods.',
    stepByStepGuidance: [
      'Inspect field corners to check soil compaction and cracking.',
      'Ensure irrigation channels are free of weeds and silt.',
      'Start irrigation during early morning or late afternoon to minimize evaporation losses.',
      'Avoid stagnant standing water for more than 12 hours.'
    ],
    bestTime: 'Tomorrow morning between 6:00 AM - 10:00 AM',
    expectedBenefits: 'Improves root anchorage and ensures 15-20% higher fertile tiller count.',
    estimatedRiskIfIgnored: 'Permanent reduction in tiller formation leading to 4-5 quintals/acre yield loss.'
  },
  {
    id: 'act-2',
    title: 'Apply First Split Urea with Zinc',
    category: 'Fertilizer',
    priority: 'Medium',
    status: 'Upcoming',
    icon: 'Sprout',
    shortSummary: 'Broadcast Urea 45 kg/acre immediately preceding or 2 days after CRI irrigation.',
    reason: 'Vegetative spikelet formation requires active nitrogen availability for robust stem development.',
    scientificExplanation: 'Nitrogen applied at crown root stage stimulates cytokinin synthesis in roots, preventing tiller mortality and increasing leaf area index.',
    recommendedAction: 'Top dress Neem Coated Urea mixed with 5 kg Zinc Sulfate (33% Monohydrate).',
    stepByStepGuidance: [
      'Mix Urea and Zinc Sulfate evenly right before application.',
      'Broadcast uniformly across the field.',
      'Ensure soil has adequate moisture so granules dissolve rapidly without volatilization.'
    ],
    bestTime: 'Day after irrigation once soil is workable (wapsa condition)',
    expectedBenefits: 'Deep green foliage, enhanced photosynthetic efficiency, and uniform canopy growth.',
    estimatedRiskIfIgnored: 'Nitrogen deficiency chlorosis and premature leaf senescence.'
  },
  {
    id: 'act-3',
    title: 'Scout for Yellow Rust & Aphids',
    category: 'Pest Control',
    priority: 'Medium',
    status: 'Monitoring',
    icon: 'Bug',
    shortSummary: 'Moderate morning fog and temperature range (10-22°C) favor stripe rust germination.',
    reason: 'Current atmospheric humidity of 78% creates micro-climatic conditions suitable for Puccinia fungal spores.',
    scientificExplanation: 'Puccinia striiformis urediniospores germinate when free water is present on leaf blades for >4 hours between 10-15°C.',
    recommendedAction: 'Inspect 20 random plants across field diagonals, checking the lower leaf tiers.',
    stepByStepGuidance: [
      'Walk through field in a W-pattern.',
      'Inspect both upper and lower leaf surfaces for yellow linear stripes.',
      'If yellow powder rubs off on fingers, mark the patch for targeted fungicide spray.'
    ],
    bestTime: 'Tomorrow late afternoon (3:00 PM - 5:00 PM)',
    expectedBenefits: 'Early localized spot treatment saves chemical cost and prevents field-wide epidemic.',
    estimatedRiskIfIgnored: 'Rapid explosive spread across entire farm within 7 days if weather remains overcast.'
  },
  {
    id: 'act-4',
    title: 'Market Intelligence: Check Mandi Rates',
    category: 'General',
    priority: 'Low',
    status: 'Opportunity',
    icon: 'TrendingUp',
    shortSummary: 'Local mandi arrivals are moderate; current spot price is ₹2,465/Qtl, ₹190 above MSP.',
    reason: 'Early crop demand from flour mills is strong due to lower buffer carryover stocks.',
    scientificExplanation: 'Market supply-demand dynamics indicate favorable spot prices in northern state APMC mandis.',
    recommendedAction: 'Monitor electronic National Agriculture Market (e-NAM) lot bidding and consider advance booking.',
    stepByStepGuidance: [
      'Check certified moisture criteria (must be under 12% at harvest).',
      'Compare nearby APMC mandi arrival prices.',
      'Register on e-NAM for direct trader auctions.'
    ],
    bestTime: 'During weekly mandi trading hours (10:00 AM - 2:00 PM)',
    expectedBenefits: 'Gain 5-8% price premium over standard MSP baseline.',
    estimatedRiskIfIgnored: 'Selling in distress to local village middlemen at discount.'
  }
];

export const DEFAULT_CALENDAR_TASKS: CalendarTask[] = [
  { id: 'cal-1', crop: 'Wheat', taskName: 'Deep Summer Ploughing & Laser Leveling', stage: 'Land Prep', dueDate: '2026-10-15', completed: true, reminderEnabled: false, category: 'Preparation', notes: 'Completed with tractor disc plough.' },
  { id: 'cal-2', crop: 'Wheat', taskName: 'Basal Fertilizer Application (DAP + MOP)', stage: 'Land Prep', dueDate: '2026-11-02', completed: true, reminderEnabled: false, category: 'Fertilizer', notes: '55 kg DAP + 20 kg MOP per acre.' },
  { id: 'cal-3', crop: 'Wheat', taskName: 'Certified Seed Treatment & Zero-Till Sowing', stage: 'Sowing', dueDate: '2026-11-05', completed: true, reminderEnabled: false, category: 'Sowing', notes: 'HD 3086 seeds treated with Vitavax.' },
  { id: 'cal-4', crop: 'Wheat', taskName: 'First Irrigation at Crown Root Initiation (CRI)', stage: 'Tillering', dueDate: '2026-11-26', completed: false, reminderEnabled: true, category: 'Irrigation', notes: 'Maintain 5 cm water depth.' },
  { id: 'cal-5', crop: 'Wheat', taskName: 'First Nitrogen Top Dress (Urea + Zinc)', stage: 'Tillering', dueDate: '2026-11-28', completed: false, reminderEnabled: true, category: 'Fertilizer', notes: '45 kg Urea + 5 kg Zinc Sulfate 33%.' },
  { id: 'cal-6', crop: 'Wheat', taskName: 'Broadleaf & Grass Weeding Spray', stage: 'Vegetative', dueDate: '2026-12-10', completed: false, reminderEnabled: true, category: 'Weeding', notes: 'Clodinafop + Metsulfuron combination.' },
  { id: 'cal-7', crop: 'Wheat', taskName: 'Second Irrigation at Late Tillering Stage', stage: 'Jointing', dueDate: '2026-12-20', completed: false, reminderEnabled: true, category: 'Irrigation', notes: 'Check soil moisture before pumping.' },
  { id: 'cal-8', crop: 'Wheat', taskName: 'Yellow Rust Prophylactic Scouting', stage: 'Stem Elongation', dueDate: '2027-01-05', completed: false, reminderEnabled: true, category: 'Inspection', notes: 'Check lower leaf canopies.' },
  { id: 'cal-9', crop: 'Wheat', taskName: 'Third Irrigation at Flowering / Booting', stage: 'Flowering', dueDate: '2027-02-02', completed: false, reminderEnabled: true, category: 'Irrigation', notes: 'Crucial for ear-head length.' },
  { id: 'cal-10', crop: 'Wheat', taskName: 'Fourth Irrigation at Grain Milking Stage', stage: 'Grain Filling', dueDate: '2027-02-25', completed: false, reminderEnabled: true, category: 'Irrigation', notes: 'Avoid irrigation during windy afternoons.' },
  { id: 'cal-11', crop: 'Wheat', taskName: 'Harvest Moisture Check & Combine Harvesting', stage: 'Harvest', dueDate: '2027-04-10', completed: false, reminderEnabled: true, category: 'Harvest', notes: 'Grain moisture must be under 12%.' },
  { id: 'cal-12', crop: 'Wheat', taskName: 'Grain Storage & Neem Leaf Treatment', stage: 'Storage', dueDate: '2027-04-18', completed: false, reminderEnabled: true, category: 'Storage', notes: 'Air-tight bin storage to prevent weevils.' }
];

export const DEFAULT_FARMING_HISTORY: FarmingHistoryItem[] = [
  { id: 'hist-1', date: '2026-11-05', activityType: 'Seed Sowing', title: 'Wheat Sowing HD 3086', description: 'Planted high-yielding variety HD 3086 across 4 acres using zero-till seed drill.', cost: 4800, notes: 'Germination rate 92% observed after 6 days.' },
  { id: 'hist-2', date: '2026-11-02', activityType: 'Fertilizer', title: 'Basal Fertilizer Broadcast', description: 'Applied 220 kg DAP and 80 kg MOP as basal dose during final seedbed preparation.', cost: 6800, notes: 'Soil incorporated immediately.' },
  { id: 'hist-3', date: '2026-10-18', activityType: 'Ploughing', title: 'Cross Ploughing & Planking', description: 'Two rounds of disc ploughing followed by rotavator and laser leveling.', cost: 5200, notes: 'Field leveled to 0.1% grade.' },
  { id: 'hist-4', date: '2026-10-02', activityType: 'Harvest', title: 'Paddy Harvest & Sale', description: 'Harvested Basmati 1121 with combine harvester. Total yield: 88 Quintals.', cost: 7500, notes: 'Sold at Khanna Mandi @ ₹3,950/Qtl.' }
];

export const SAMPLE_CROP_SCANS: CropScanReport[] = [
  {
    id: 'scan-1',
    cropName: 'Wheat (HD 3086)',
    healthScore: 78,
    growthStage: 'Tillering to Stem Elongation',
    disease: {
      detected: true,
      name: 'Early Stripe / Yellow Rust',
      severity: 'Moderate',
      confidence: 0.91,
      symptoms: 'Small yellow linear streaks on upper foliage leaves with powdery pustules.',
    },
    pests: {
      detected: false,
      name: 'None observed',
      severity: 'Low',
      details: 'No major aphid infestation detected.',
    },
    waterStatus: {
      status: 'Adequate',
      moistureLevel: 68,
      recommendation: 'Soil moisture is optimal; schedule next light irrigation in 4-5 days.',
    },
    nutrientStatus: {
      nitrogenDeficiency: 'Mild',
      phosphorusDeficiency: 'None',
      potassiumDeficiency: 'None',
      summary: 'Slight pale green coloration on older leaves suggesting nitrogen replenishment needed.',
    },
    weedDetection: {
      detected: true,
      level: 'Low',
      species: 'Phalaris minor (Canary grass) spotted near field bunds.',
    },
    leafHealth: {
      chlorophyllLevel: 'Good (76%)',
      leafSpotRatio: '7%',
      canopyVigor: 'Vigorous',
    },
    estimatedYield: '22.0 - 24.5 Quintals / Acre',
    riskLevel: 'Medium',
    aiRecommendation: {
      summary: 'Spot spray Propiconazole 25% EC on affected field patches before fungal spores spread.',
      recommendedFertilizer: 'Urea @ 25 kg/acre + Zinc Sulfate @ 5 kg/acre.',
      recommendedPesticide: 'Tilt / Propiconazole 25% EC @ 1 ml/L (200 ml in 200L water per acre).',
      waterRecommendation: 'Schedule next irrigation in 4 days post spray.',
      preventiveMeasures: [
        'Avoid excessive late nitrogen fertilizer.',
        'Clean field borders of alternate host wild grasses.',
        'Spray during morning hours after dew dries.'
      ],
      recommendedRescanDate: '2026-09-25',
    },
    createdAt: '2026-09-20T05:30:00Z',
    imageUrl: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=600&auto=format&fit=crop&q=80',
  }
];

export const CROPS_KNOWLEDGE_BASE: CropEncyclopediaItem[] = CROPS_ENCYCLOPEDIA.map((c) => ({
  ...c,
  suitableSoil: Array.isArray(c.suitableSoil) ? c.suitableSoil : [c.suitableSoil],
  varieties: c.varieties || ['Certified ICAR Var. 1', 'High Yielding Hybrid 2', 'Pusa Gold'],
  sowingTime: c.sowingTime || (c.season === 'Rabi' ? 'Oct 25 - Nov 15' : 'Jun 15 - Jul 10'),
  harvestTime: c.harvestTime || (c.season === 'Rabi' ? 'Apr 01 - Apr 25' : 'Oct 15 - Nov 15'),
  seedRatePerAcre: c.seedRatePerAcre || '40-45 kg / Acre',
  fertilizerGuidelines: c.fertilizerGuidelines || 'DAP 55kg + Urea 70kg + MOP 20kg',
  majorPestsAndDiseases: c.majorPestsAndDiseases || c.commonDiseases || ['Rust', 'Aphids', 'Blight'],
  averageYieldPerAcre: c.averageYieldPerAcre || c.expectedYield || '22-25 Quintals / Acre',
}));

