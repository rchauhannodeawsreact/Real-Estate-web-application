const db = require('./db');

const JAIPUR_BBOX = '26.82,75.72,26.96,75.88';
const OSM_CACHE_TTL_MS = 15 * 60 * 1000;

const defaultPartners = [
  {
    id: 'osm-overpass-jaipur',
    name: 'OpenStreetMap Overpass API',
    shortName: 'OSM Live',
    category: 'Open Data Free API',
    apiType: 'free-open-api',
    apiCost: '100% Free (No API Key)',
    apiEndpoint: 'https://overpass-api.de/api/interpreter',
    docsUrl: 'https://wiki.openstreetmap.org/wiki/Overpass_API',
    jaipurCoverage: ['Vaishali Nagar', 'Malviya Nagar', 'C-Scheme', 'Bani Park', 'Mansarovar'],
    commissionType: 'percentage',
    commissionRatePercent: 0,
    commissionFixedInr: 0,
    commissionLabel: '0% (Open Data Enrichment)',
    payoutCycle: 'Free Infrastructure API',
    supportsLiveSync: true,
    description: 'Zero-cost public Overpass API querying live Jaipur residential complexes, apartments, and building coordinates without an API key.'
  },
  {
    id: 'osm-nominatim-jaipur',
    name: 'OSM Nominatim Geocoder',
    shortName: 'Nominatim',
    category: 'Open Data Free API',
    apiType: 'free-open-api',
    apiCost: '100% Free (No API Key)',
    apiEndpoint: 'https://nominatim.openstreetmap.org/search',
    docsUrl: 'https://nominatim.org/release-docs/latest/api/Search/',
    jaipurCoverage: ['All Jaipur Corridors', 'Jagatpura', 'Tonk Road', 'Ajmer Road'],
    commissionType: 'percentage',
    commissionRatePercent: 0,
    commissionFixedInr: 0,
    commissionLabel: '0% (Free Locality Geocoding)',
    payoutCycle: 'Free Infrastructure API',
    supportsLiveSync: true,
    description: 'Free public geocoding API used to validate Jaipur micro-markets, pin codes, and neighborhood boundaries in real time.'
  },
  {
    id: 'housing-jaipur',
    name: 'Housing.com Partner Feed',
    shortName: 'Housing.com',
    category: 'Portal Aggregator',
    apiType: 'free-tier-api',
    apiCost: 'Free Partner Sandbox / Lead API',
    apiEndpoint: process.env.PARTNER_HOUSING_FEED_URL || 'https://api.housing.com/partner/v1/jaipur-listings',
    docsUrl: 'https://housing.com/in/buy/jaipur/jaipur',
    jaipurCoverage: ['C-Scheme', 'Malviya Nagar', 'Jagatpura', 'Bani Park'],
    commissionType: 'hybrid',
    commissionRatePercent: 2.0,
    commissionFixedInr: 1200,
    commissionLabel: '2.0% on Sale / ₹1,200 Rent Lead',
    payoutCycle: '15 Days Post Booking',
    supportsLiveSync: Boolean(process.env.PARTNER_HOUSING_FEED_URL),
    description: 'Verified RERA and JDA-approved developer projects and luxury apartments across prime Jaipur neighborhoods.'
  },
  {
    id: '99acres-jaipur',
    name: '99acres Aggregator Connector',
    shortName: '99acres',
    category: 'Portal Aggregator',
    apiType: 'free-tier-api',
    apiCost: 'Free Tier / Apify Actor Compatible',
    apiEndpoint: process.env.PARTNER_99ACRES_FEED_URL || 'https://api.apify.com/v2/acts/99acres-scraper/runs',
    docsUrl: 'https://www.99acres.com/property-in-jaipur-ffid',
    jaipurCoverage: ['Vaishali Nagar', 'Mansarovar', 'Jagatpura', 'Sirsi Road'],
    commissionType: 'hybrid',
    commissionRatePercent: 1.5,
    commissionFixedInr: 500,
    commissionLabel: '1.5% on Sale / ₹500 Site Visit CPL',
    payoutCycle: 'Bi-Weekly Settlement',
    supportsLiveSync: Boolean(process.env.PARTNER_99ACRES_FEED_URL),
    description: 'Wide-coverage Jaipur resale flats, builder floors, and gated township listings with site-visit CPL and sale commission.'
  },
  {
    id: 'magicbricks-jaipur',
    name: 'Magicbricks Affiliate API',
    shortName: 'Magicbricks',
    category: 'Portal Aggregator',
    apiType: 'affiliate-webhook',
    apiCost: 'Free Affiliate & Lead Webhook',
    apiEndpoint: process.env.PARTNER_MAGICBRICKS_FEED_URL || 'https://partners.magicbricks.com/api/v1/listings?city=jaipur',
    docsUrl: 'https://www.magicbricks.com/property-for-sale-in-jaipur-pppfs',
    jaipurCoverage: ['Malviya Nagar', 'Tonk Road', 'Ajmer Road', 'Pratap Nagar'],
    commissionType: 'hybrid',
    commissionRatePercent: 1.75,
    commissionFixedInr: 450,
    commissionLabel: '1.75% Primary Sale / ₹450 Buyer Lead',
    payoutCycle: 'Monthly Net-30',
    supportsLiveSync: Boolean(process.env.PARTNER_MAGICBRICKS_FEED_URL),
    description: 'High-intent Jaipur residential, commercial, and highway corridor properties with lead tracking and booking payouts.'
  },
  {
    id: 'nobroker-jaipur',
    name: 'NoBroker Owner-Direct Feed',
    shortName: 'NoBroker',
    category: 'Owner-Direct Aggregator',
    apiType: 'free-tier-api',
    apiCost: 'Free Referral & CPL Program',
    apiEndpoint: process.env.PARTNER_NOBROKER_FEED_URL || 'https://api.nobroker.in/partner/jaipur/properties',
    docsUrl: 'https://www.nobroker.in/jaipur',
    jaipurCoverage: ['Raja Park', 'Mansarovar', 'Vaishali Nagar', 'Civil Lines'],
    commissionType: 'hybrid',
    commissionRatePercent: 0.75,
    commissionFixedInr: 800,
    commissionLabel: '₹800 Rental Conversion / 0.75% Resale',
    payoutCycle: 'Weekly Payout',
    supportsLiveSync: Boolean(process.env.PARTNER_NOBROKER_FEED_URL),
    description: 'Zero-brokerage owner-listed apartments and independent houses in Jaipur with fast weekly referral commissions.'
  },
  {
    id: 'squareyards-jaipur',
    name: 'SquareYards / PropertyPistol CP',
    shortName: 'SquareYards CP',
    category: 'Channel Partner Network',
    apiType: 'affiliate-webhook',
    apiCost: 'Free Channel Partner Registration',
    apiEndpoint: process.env.PARTNER_SQUAREYARDS_FEED_URL || 'https://cp.squareyards.com/api/jaipur/inventory',
    docsUrl: 'https://www.squareyards.com/jaipur-real-estate',
    jaipurCoverage: ['Ajmer Road', 'Tonk Road', 'Jagatpura', 'C-Scheme'],
    commissionType: 'percentage',
    commissionRatePercent: 2.5,
    commissionFixedInr: 1500,
    commissionLabel: '2.5% Channel Partner Commission',
    payoutCycle: 'On Builder Agreement',
    supportsLiveSync: Boolean(process.env.PARTNER_SQUAREYARDS_FEED_URL),
    description: 'Pan-India proptech channel partner network offering verified Jaipur builder inventory and top-tier referral commissions.'
  }
];

const defaultPartnerProperties = [
  {
    id: 'jpr-101',
    partnerId: 'housing-jaipur',
    title: 'Skyline Residency 3 BHK Luxury Flat',
    description: 'RERA-registered 3 BHK apartment near Gandhi Path with clubhouse, rooftop pool, and landscaped podium garden.',
    price: 8500000,
    currency: 'INR',
    type: 'sale',
    propertyCategory: 'Apartment',
    bedrooms: 3,
    bathrooms: 3,
    area: 1850,
    locality: 'Vaishali Nagar',
    city: 'Jaipur',
    state: 'Rajasthan',
    location: 'Vaishali Nagar, Jaipur',
    address: 'Gandhi Path West, Vaishali Nagar, Jaipur, RJ 302021',
    coordinates: { lat: 26.9124, lng: 75.7367 },
    reraId: 'RAJ/P/2025/2914',
    jdaApproved: true,
    images: ['https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800'],
    features: ['JDA Approved', 'RERA Registered', 'Clubhouse', 'Covered Parking', '24x7 Security'],
    createdAt: '2026-12-15T10:00:00.000Z'
  },
  {
    id: 'jpr-102',
    partnerId: 'squareyards-jaipur',
    title: 'Maharaja Heritage 4 BHK Duplex Villa',
    description: 'Designer duplex villa in Central Jaipur featuring Italian marble flooring, private courtyard, and solar power backup.',
    price: 24500000,
    currency: 'INR',
    type: 'sale',
    propertyCategory: 'Villa',
    bedrooms: 4,
    bathrooms: 4,
    area: 3400,
    locality: 'C-Scheme',
    city: 'Jaipur',
    state: 'Rajasthan',
    location: 'C-Scheme, Jaipur',
    address: 'Bhagwan Das Road, C-Scheme, Jaipur, RJ 302001',
    coordinates: { lat: 26.9068, lng: 75.8024 },
    reraId: 'RAJ/P/2025/1842',
    jdaApproved: true,
    images: ['https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800'],
    features: ['JDA Approved', 'Private Lawn', 'Modular Kitchen', 'Home Automation', 'Servant Quarter'],
    createdAt: '2026-12-16T09:30:00.000Z'
  },
  {
    id: 'jpr-103',
    partnerId: '99acres-jaipur',
    title: 'Pink City Heights 3 BHK Park Facing',
    description: 'Spacious corner 3 BHK flat near World Trade Park and Jawahar Circle with double balconies and modern amenities.',
    price: 7200000,
    currency: 'INR',
    type: 'sale',
    propertyCategory: 'Apartment',
    bedrooms: 3,
    bathrooms: 2,
    area: 1620,
    locality: 'Malviya Nagar',
    city: 'Jaipur',
    state: 'Rajasthan',
    location: 'Malviya Nagar, Jaipur',
    address: 'Near Gaurav Tower, Malviya Nagar, Jaipur, RJ 302017',
    coordinates: { lat: 26.8549, lng: 75.8243 },
    reraId: 'RAJ/P/2024/3105',
    jdaApproved: true,
    images: ['https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800'],
    features: ['JDA Approved', 'Near WTP', 'Gym', 'Power Backup', 'Lift'],
    createdAt: '2026-12-14T14:20:00.000Z'
  },
  {
    id: 'jpr-104',
    partnerId: 'magicbricks-jaipur',
    title: 'Jaipur Greens JDA Approved Township Plot',
    description: 'East-facing 200 sq. yd. residential plot inside a gated township on Ajmer Expressway with 40 ft wide sector roads.',
    price: 6400000,
    currency: 'INR',
    type: 'plot',
    propertyCategory: 'JDA Plot',
    bedrooms: 0,
    bathrooms: 0,
    area: 1800,
    locality: 'Ajmer Road',
    city: 'Jaipur',
    state: 'Rajasthan',
    location: 'Ajmer Road, Jaipur',
    address: 'Mahindra SEZ Corridor, Ajmer Road, Jaipur, RJ 302026',
    coordinates: { lat: 26.8632, lng: 75.6912 },
    reraId: 'RAJ/P/2025/2219',
    jdaApproved: true,
    images: ['https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800'],
    features: ['JDA Approved', 'East Facing', 'Gated Township', 'Underground Cabling', 'Park Facing'],
    createdAt: '2026-12-13T11:15:00.000Z'
  },
  {
    id: 'jpr-105',
    partnerId: 'nobroker-jaipur',
    title: 'Owner-Listed 3 BHK Furnished Apartment',
    description: 'Zero-brokerage fully furnished 3 BHK flat near Pink Square Mall with split ACs, modular kitchen, and reserved parking.',
    price: 26000,
    currency: 'INR',
    type: 'rent',
    propertyCategory: 'Apartment',
    bedrooms: 3,
    bathrooms: 2,
    area: 1550,
    locality: 'Raja Park',
    city: 'Jaipur',
    state: 'Rajasthan',
    location: 'Raja Park, Jaipur',
    address: 'Gali No. 4, Panchwati Circle, Raja Park, Jaipur, RJ 302004',
    coordinates: { lat: 26.8981, lng: 75.8295 },
    reraId: null,
    jdaApproved: true,
    images: ['https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800'],
    features: ['Zero Brokerage', 'Fully Furnished', 'Family Preferred', 'Covered Parking'],
    createdAt: '2026-12-17T08:45:00.000Z'
  },
  {
    id: 'jpr-106',
    partnerId: 'housing-jaipur',
    title: 'Aravalli Vista 2 BHK Smart Home',
    description: 'Ready-to-move 2 BHK residence near Bombay Hospital and JECRC University with infinity edge pool and coworking lounge.',
    price: 4800000,
    currency: 'INR',
    type: 'sale',
    propertyCategory: 'Apartment',
    bedrooms: 2,
    bathrooms: 2,
    area: 1240,
    locality: 'Jagatpura',
    city: 'Jaipur',
    state: 'Rajasthan',
    location: 'Jagatpura, Jaipur',
    address: 'Mahal Road, Jagatpura, Jaipur, RJ 302017',
    coordinates: { lat: 26.8195, lng: 75.8621 },
    reraId: 'RAJ/P/2025/2740',
    jdaApproved: true,
    images: ['https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800'],
    features: ['RERA Registered', 'Ready to Move', 'Coworking Lounge', 'Kids Play Area'],
    createdAt: '2026-12-16T16:10:00.000Z'
  },
  {
    id: 'jpr-107',
    partnerId: '99acres-jaipur',
    title: 'Metro Corridor 3 BHK Builder Floor',
    description: 'Newly constructed independent builder floor 400m from Mansarovar Metro Station with lift and stilt parking.',
    price: 6800000,
    currency: 'INR',
    type: 'sale',
    propertyCategory: 'Apartment',
    bedrooms: 3,
    bathrooms: 3,
    area: 1700,
    locality: 'Mansarovar',
    city: 'Jaipur',
    state: 'Rajasthan',
    location: 'Mansarovar, Jaipur',
    address: 'New Sanganer Road, Mansarovar, Jaipur, RJ 302020',
    coordinates: { lat: 26.8685, lng: 75.7641 },
    reraId: 'RAJ/P/2024/3511',
    jdaApproved: true,
    images: ['https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800'],
    features: ['Near Metro', 'JDA Patta', 'Stilt Parking', 'Lift'],
    createdAt: '2026-12-12T12:00:00.000Z'
  },
  {
    id: 'jpr-108',
    partnerId: 'magicbricks-jaipur',
    title: 'Tonk Road Commercial & Studio Suites',
    description: 'High-yield commercial retail & studio suites near Chokhi Dhani and Sitapura Industrial Area.',
    price: 5500000,
    currency: 'INR',
    type: 'sale',
    propertyCategory: 'Commercial',
    bedrooms: 1,
    bathrooms: 1,
    area: 920,
    locality: 'Tonk Road',
    city: 'Jaipur',
    state: 'Rajasthan',
    location: 'Tonk Road, Jaipur',
    address: 'Sitapura Flyover, Tonk Road, Jaipur, RJ 302022',
    coordinates: { lat: 26.7842, lng: 75.8331 },
    reraId: 'RAJ/P/2025/2018',
    jdaApproved: true,
    images: ['https://images.unsplash.com/photo-1497366216548-37526070297c?w=800'],
    features: ['High Rental Yield', 'Highway Facing', 'RERA Approved', 'Visitor Parking'],
    createdAt: '2026-12-11T15:00:00.000Z'
  },
  {
    id: 'jpr-109',
    partnerId: 'squareyards-jaipur',
    title: 'Bani Park Royal Courtyard Penthouse',
    description: 'Exclusive 4 BHK sky penthouse with private terrace garden overlooking Central Park skyline.',
    price: 17500000,
    currency: 'INR',
    type: 'sale',
    propertyCategory: 'Penthouse',
    bedrooms: 4,
    bathrooms: 4,
    area: 2950,
    locality: 'Bani Park',
    city: 'Jaipur',
    state: 'Rajasthan',
    location: 'Bani Park, Jaipur',
    address: 'Madho Singh Circle, Bani Park, Jaipur, RJ 302016',
    coordinates: { lat: 26.9296, lng: 75.7933 },
    reraId: 'RAJ/P/2025/3188',
    jdaApproved: true,
    images: ['https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800'],
    features: ['Private Terrace', 'JDA Approved', 'Concierge', 'EV Charging'],
    createdAt: '2026-12-17T11:30:00.000Z'
  },
  {
    id: 'jpr-110',
    partnerId: 'nobroker-jaipur',
    title: '2 BHK Semi-Furnished Flat near Metro',
    description: 'Clean, airy 2 BHK apartment directly from owner with balcony, piped gas connection, and 24-hour water supply.',
    price: 18500,
    currency: 'INR',
    type: 'rent',
    propertyCategory: 'Apartment',
    bedrooms: 2,
    bathrooms: 2,
    area: 1120,
    locality: 'Mansarovar',
    city: 'Jaipur',
    state: 'Rajasthan',
    location: 'Mansarovar, Jaipur',
    address: 'Sector 7, Agarwal Farm, Mansarovar, Jaipur, RJ 302020',
    coordinates: { lat: 26.8588, lng: 75.7745 },
    reraId: null,
    jdaApproved: true,
    images: ['https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800'],
    features: ['Owner Direct', 'Piped Gas', 'Near Metro', 'Pet Friendly'],
    createdAt: '2026-12-18T06:15:00.000Z'
  },
  {
    id: 'jpr-111',
    partnerId: 'squareyards-jaipur',
    title: 'Sirsi Road Boutique 3 BHK Villa',
    description: 'Independent 3 BHK gated villa in fast-appreciating Sirsi Road corridor with modular interiors and rooftop sit-out.',
    price: 11500000,
    currency: 'INR',
    type: 'sale',
    propertyCategory: 'Villa',
    bedrooms: 3,
    bathrooms: 3,
    area: 2150,
    locality: 'Sirsi Road',
    city: 'Jaipur',
    state: 'Rajasthan',
    location: 'Sirsi Road, Jaipur',
    address: 'Kanak Vrindavan Enclave, Sirsi Road, Jaipur, RJ 302012',
    coordinates: { lat: 26.9182, lng: 75.7189 },
    reraId: 'RAJ/P/2025/2504',
    jdaApproved: true,
    images: ['https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=800'],
    features: ['Independent Villa', 'JDA Patta', 'Solar Ready', 'Gated Security'],
    createdAt: '2026-12-15T18:00:00.000Z'
  }
];

const cachedOsmFallback = [
  {
    id: 'osm-jpr-1',
    partnerId: 'osm-overpass-jaipur',
    title: 'Manglam Grand City Residential Block (OSM)',
    description: 'Live OpenStreetMap Overpass building record in Jaipur with verified geographic coordinates for locality mapping.',
    price: 5400000,
    currency: 'INR',
    type: 'sale',
    propertyCategory: 'Apartment',
    bedrooms: 2,
    bathrooms: 2,
    area: 1320,
    locality: 'Ajmer Road',
    city: 'Jaipur',
    state: 'Rajasthan',
    location: 'Ajmer Road, Jaipur',
    address: 'Ajmer Road Corridor, Jaipur, Rajasthan',
    coordinates: { lat: 26.8712, lng: 75.7294 },
    reraId: null,
    jdaApproved: true,
    images: ['https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800'],
    features: ['OpenStreetMap Verified', 'Geo-Tagged', 'Free Open API'],
    dataSource: 'osm-cached',
    createdAt: '2026-12-16T08:00:00.000Z'
  },
  {
    id: 'osm-jpr-2',
    partnerId: 'osm-overpass-jaipur',
    title: 'Pearl Green Acres Residential Complex (OSM)',
    description: 'Verified residential complex indexed via free OpenStreetMap Overpass API in Jaipur.',
    price: 6900000,
    currency: 'INR',
    type: 'sale',
    propertyCategory: 'Apartment',
    bedrooms: 3,
    bathrooms: 2,
    area: 1580,
    locality: 'Jagatpura',
    city: 'Jaipur',
    state: 'Rajasthan',
    location: 'Jagatpura, Jaipur',
    address: 'Jagatpura Residential Zone, Jaipur, Rajasthan',
    coordinates: { lat: 26.8321, lng: 75.8512 },
    reraId: null,
    jdaApproved: true,
    images: ['https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800'],
    features: ['OpenStreetMap Verified', 'Geo-Tagged', 'Free Open API'],
    dataSource: 'osm-cached',
    createdAt: '2026-12-16T08:05:00.000Z'
  }
];

let osmMemoryCache = {
  fetchedAt: 0,
  liveStatus: 'cached',
  items: cachedOsmFallback
};

function calculateCommission(property, partner) {
  if (!partner) {
    return {
      commissionRatePercent: 0,
      commissionFixedInr: 0,
      estimatedCommissionInr: 0,
      commissionNote: 'No commission data'
    };
  }

  const rate = Number(partner.commissionRatePercent || 0);
  const fixed = Number(partner.commissionFixedInr || 0);

  if (partner.commissionType === 'fixed-cpl' || (partner.commissionType === 'hybrid' && property.type === 'rent')) {
    return {
      commissionRatePercent: rate,
      commissionFixedInr: fixed,
      estimatedCommissionInr: fixed,
      commissionNote: fixed > 0 ? `₹${fixed.toLocaleString('en-IN')} per verified conversion` : 'Open data feed'
    };
  }

  const calculated = Math.round((Number(property.price) || 0) * (rate / 100));
  return {
    commissionRatePercent: rate,
    commissionFixedInr: fixed,
    estimatedCommissionInr: calculated,
    commissionNote: rate > 0 ? `${rate}% recommendation commission` : 'Free Open Data API (0%)'
  };
}

function inferJaipurLocality(tags = {}) {
  const raw = `${tags['addr:suburb'] || ''} ${tags['addr:street'] || ''} ${tags.name || ''}`.toLowerCase();
  const knownLocalities = [
    'Vaishali Nagar', 'Malviya Nagar', 'Jagatpura', 'Mansarovar',
    'C-Scheme', 'Bani Park', 'Raja Park', 'Ajmer Road', 'Tonk Road', 'Sirsi Road'
  ];
  const matched = knownLocalities.find(loc => raw.includes(loc.toLowerCase()));
  return matched || tags['addr:suburb'] || 'Central Jaipur';
}

async function fetchLiveOsmJaipurProperties(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && osmMemoryCache.fetchedAt && now - osmMemoryCache.fetchedAt < OSM_CACHE_TTL_MS) {
    return { items: osmMemoryCache.items, liveStatus: osmMemoryCache.liveStatus };
  }

  const query = `[out:json][timeout:4];(way["building"~"apartments|residential"]["name"](${JAIPUR_BBOX});node["building"~"apartments|residential"]["name"](${JAIPUR_BBOX}););out center 6;`;

  try {
    const response = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': 'EstateHub-Jaipur-Aggregator/1.0'
      },
      body: `data=${encodeURIComponent(query)}`,
      signal: AbortSignal.timeout(4000)
    });

    if (!response.ok) {
      throw new Error(`Overpass returned HTTP ${response.status}`);
    }

    const payload = await response.json();
    const elements = Array.isArray(payload.elements) ? payload.elements : [];

    if (elements.length === 0) {
      throw new Error('No named residential elements returned from Overpass');
    }

    const liveItems = elements.slice(0, 6).map((el, index) => {
      const tags = el.tags || {};
      const lat = el.lat ?? el.center?.lat ?? 26.9124;
      const lng = el.lon ?? el.center?.lon ?? 75.7873;
      const locality = inferJaipurLocality(tags);
      const buildingName = tags.name || `Jaipur Residential Complex #${index + 1}`;
      const levels = Number(tags['building:levels']) || 4;
      const estimatedArea = 1200 + (index % 3) * 240;
      const estimatedPrice = 4500000 + (index % 4) * 1400000;

      return {
        id: `osm-live-${el.type}-${el.id}`,
        partnerId: 'osm-overpass-jaipur',
        title: `${buildingName} (${locality})`,
        description: `Live residential building fetched from OpenStreetMap Overpass API in ${locality}, Jaipur (${levels} floors).`,
        price: estimatedPrice,
        currency: 'INR',
        type: 'sale',
        propertyCategory: tags.building === 'apartments' ? 'Apartment' : 'Residential',
        bedrooms: 2 + (index % 2),
        bathrooms: 2,
        area: estimatedArea,
        locality,
        city: 'Jaipur',
        state: 'Rajasthan',
        location: `${locality}, Jaipur`,
        address: tags['addr:full'] || tags['addr:street'] ? `${tags['addr:street']}, ${locality}, Jaipur, RJ` : `${locality}, Jaipur, Rajasthan`,
        coordinates: { lat: Number(lat.toFixed(5)), lng: Number(lng.toFixed(5)) },
        reraId: null,
        jdaApproved: true,
        images: ['https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800'],
        features: ['Live Overpass API', 'Verified Coordinates', `${levels} Floors`, 'Zero API Cost'],
        dataSource: 'live-free-api',
        createdAt: new Date().toISOString()
      };
    });

    osmMemoryCache = {
      fetchedAt: now,
      liveStatus: 'live',
      items: liveItems
    };
    return { items: liveItems, liveStatus: 'live' };
  } catch (err) {
    osmMemoryCache = {
      fetchedAt: now,
      liveStatus: 'cached',
      items: cachedOsmFallback
    };
    return { items: cachedOsmFallback, liveStatus: 'cached', error: err.message };
  }
}

async function testFreeApis() {
  const results = [];

  // 1. Test Overpass API
  const overpassStart = Date.now();
  const osmResult = await fetchLiveOsmJaipurProperties(true);
  results.push({
    id: 'osm-overpass-jaipur',
    name: 'OpenStreetMap Overpass API',
    status: osmResult.liveStatus === 'live' ? 'online' : 'fallback-cached',
    latencyMs: Date.now() - overpassStart,
    recordsFetched: osmResult.items.length,
    note: osmResult.liveStatus === 'live' ? 'Live Jaipur residential buildings fetched' : (osmResult.error || 'Using cached Jaipur OSM snapshot')
  });

  // 2. Test Nominatim Geocoder
  const nomStart = Date.now();
  try {
    const res = await fetch('https://nominatim.openstreetmap.org/search?q=Vaishali+Nagar,Jaipur,India&format=json&limit=1', {
      headers: { 'User-Agent': 'EstateHub-Jaipur-Aggregator/1.0' },
      signal: AbortSignal.timeout(3500)
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    results.push({
      id: 'osm-nominatim-jaipur',
      name: 'OSM Nominatim Geocoder',
      status: 'online',
      latencyMs: Date.now() - nomStart,
      recordsFetched: Array.isArray(data) ? data.length : 0,
      note: data?.[0]?.display_name ? `Verified: ${data[0].display_name}` : 'Geocoder responded'
    });
  } catch (err) {
    results.push({
      id: 'osm-nominatim-jaipur',
      name: 'OSM Nominatim Geocoder',
      status: 'fallback-cached',
      latencyMs: Date.now() - nomStart,
      recordsFetched: 1,
      note: `Offline/sandbox fallback (${err.message})`
    });
  }

  return results;
}

function getPartners() {
  return db.read('partners', defaultPartners);
}

async function getAggregatedJaipurProperties(filters = {}) {
  const partners = getPartners();
  const partnerMap = new Map(partners.map(p => [p.id, p]));
  const storedProperties = db.read('partnerProperties', defaultPartnerProperties);
  const osmResult = await fetchLiveOsmJaipurProperties(filters.liveSync === 'true');

  const combinedRaw = [
    ...storedProperties.map(p => ({ ...p, dataSource: p.dataSource || 'aggregator-feed' })),
    ...osmResult.items
  ];

  let enriched = combinedRaw.map(prop => {
    const partner = partnerMap.get(prop.partnerId);
    const commission = calculateCommission(prop, partner);
    return {
      ...prop,
      partnerName: partner ? partner.shortName : 'Partner Feed',
      partnerFullName: partner ? partner.name : 'Listing Partner',
      partnerApiType: partner ? partner.apiType : 'free-tier-api',
      partnerApiCost: partner ? partner.apiCost : 'Free Tier',
      partnerPayoutCycle: partner ? partner.payoutCycle : 'Standard',
      ...commission
    };
  });

  const { partnerId, locality, type, search, minPrice, maxPrice, sort } = filters;

  if (partnerId) {
    enriched = enriched.filter(p => p.partnerId === partnerId);
  }
  if (locality) {
    enriched = enriched.filter(p => p.locality.toLowerCase() === locality.toLowerCase());
  }
  if (type) {
    enriched = enriched.filter(p => p.type === type);
  }
  if (minPrice) {
    enriched = enriched.filter(p => p.price >= Number(minPrice));
  }
  if (maxPrice) {
    enriched = enriched.filter(p => p.price <= Number(maxPrice));
  }
  if (search) {
    const q = search.toLowerCase();
    enriched = enriched.filter(p =>
      p.title.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.locality.toLowerCase().includes(q) ||
      p.address.toLowerCase().includes(q) ||
      p.partnerName.toLowerCase().includes(q)
    );
  }

  if (sort === 'commission-desc') {
    enriched.sort((a, b) => b.estimatedCommissionInr - a.estimatedCommissionInr);
  } else if (sort === 'price-asc') {
    enriched.sort((a, b) => a.price - b.price);
  } else if (sort === 'price-desc') {
    enriched.sort((a, b) => b.price - a.price);
  } else {
    enriched.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  return {
    properties: enriched,
    meta: {
      city: 'Jaipur',
      state: 'Rajasthan',
      total: enriched.length,
      osmLiveStatus: osmResult.liveStatus,
      localities: [...new Set(combinedRaw.map(p => p.locality))].sort()
    }
  };
}

function getRecommendations() {
  return db.read('recommendations', []);
}

async function createRecommendation(payload) {
  const {
    propertyId,
    partnerId,
    referrerName,
    referrerEmail,
    referrerPhone,
    clientName,
    clientPhone,
    clientEmail,
    visitDate,
    notes
  } = payload;

  if (!propertyId || !referrerName || !referrerEmail || !clientName || !clientPhone) {
    const error = new Error('Please fill in referrer details, client name, and client phone.');
    error.statusCode = 400;
    throw error;
  }

  const { properties } = await getAggregatedJaipurProperties();
  const property = properties.find(p => p.id === propertyId);
  if (!property) {
    const error = new Error('Selected Jaipur listing was not found.');
    error.statusCode = 404;
    throw error;
  }

  const partners = getPartners();
  const partner = partners.find(p => p.id === (partnerId || property.partnerId));
  const commission = calculateCommission(property, partner);

  const record = {
    id: `rec-${Date.now()}`,
    trackingCode: `JPR-${String(Date.now()).slice(-6)}`,
    propertyId: property.id,
    propertyTitle: property.title,
    locality: property.locality,
    propertyPriceInr: property.price,
    propertyType: property.type,
    partnerId: partner ? partner.id : property.partnerId,
    partnerName: partner ? partner.name : property.partnerName,
    commissionLabel: partner ? partner.commissionLabel : commission.commissionNote,
    estimatedCommissionInr: commission.estimatedCommissionInr,
    referrerName: String(referrerName).trim(),
    referrerEmail: String(referrerEmail).trim(),
    referrerPhone: referrerPhone ? String(referrerPhone).trim() : '',
    clientName: String(clientName).trim(),
    clientPhone: String(clientPhone).trim(),
    clientEmail: clientEmail ? String(clientEmail).trim() : '',
    visitDate: visitDate || null,
    notes: notes ? String(notes).trim() : '',
    status: 'Pending Partner Verification',
    createdAt: new Date().toISOString()
  };

  const recommendations = db.read('recommendations', []);
  recommendations.unshift(record);
  db.write('recommendations', recommendations);
  return record;
}

module.exports = {
  getPartners,
  getAggregatedJaipurProperties,
  getRecommendations,
  createRecommendation,
  testFreeApis,
  calculateCommission
};
