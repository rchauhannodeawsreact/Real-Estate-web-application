const express = require('express');
const cors = require('cors');
const path = require('path');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const db = require('./db');
const partnersService = require('./partnersService');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'real-estate-secret-key-change-in-production';

app.use(cors());
app.use(express.json());

// IMPORTANT: Never serve the /data folder publicly
// Only serve uploads if needed
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ==================== SEED DATA (used only if JSON files don't exist) ====================

const defaultProperties = [
  {
    id: '1',
    title: 'Modern Luxury Villa with Ocean View',
    description: 'Stunning 5-bedroom villa with panoramic ocean views, private pool, and gourmet kitchen. Perfect for luxury living.',
    price: 2500000,
    type: 'sale',
    status: 'available',
    bedrooms: 5,
    bathrooms: 4,
    area: 4500,
    location: 'Malibu, CA',
    address: '123 Ocean Drive, Malibu, CA 90265',
    images: [
      'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800',
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800'
    ],
    features: ['Pool', 'Ocean View', 'Garage', 'Garden', 'Smart Home'],
    agentId: '1',
    createdAt: new Date().toISOString(),
    featured: true
  },
  {
    id: '2',
    title: 'Downtown Penthouse Apartment',
    description: 'Elegant penthouse in the heart of the city with floor-to-ceiling windows and rooftop terrace.',
    price: 1800000,
    type: 'sale',
    status: 'available',
    bedrooms: 3,
    bathrooms: 3,
    area: 2800,
    location: 'New York, NY',
    address: '456 Park Avenue, New York, NY 10022',
    images: [
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800'
    ],
    features: ['Terrace', 'City View', 'Concierge', 'Gym', 'Parking'],
    agentId: '2',
    createdAt: new Date().toISOString(),
    featured: true
  },
  {
    id: '3',
    title: 'Cozy Family Home for Rent',
    description: 'Beautiful 4-bedroom family home in a quiet suburban neighborhood. Close to schools and parks.',
    price: 3500,
    type: 'rent',
    status: 'available',
    bedrooms: 4,
    bathrooms: 2,
    area: 2200,
    location: 'Austin, TX',
    address: '789 Maple Street, Austin, TX 78701',
    images: [
      'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800',
      'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800'
    ],
    features: ['Backyard', 'Fireplace', 'Garage', 'Near Schools'],
    agentId: '1',
    createdAt: new Date().toISOString(),
    featured: false
  },
  {
    id: '4',
    title: 'Beachfront Condo',
    description: 'Luxurious beachfront condo with direct beach access and stunning sunrise views.',
    price: 950000,
    type: 'sale',
    status: 'available',
    bedrooms: 2,
    bathrooms: 2,
    area: 1500,
    location: 'Miami, FL',
    address: '321 Beach Blvd, Miami, FL 33139',
    images: [
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800'
    ],
    features: ['Beach Access', 'Balcony', 'Pool', 'Security'],
    agentId: '2',
    createdAt: new Date().toISOString(),
    featured: true
  },
  {
    id: '5',
    title: 'Modern Office Space for Rent',
    description: 'Prime commercial office space in business district. Fully furnished and ready to move in.',
    price: 8000,
    type: 'rent',
    status: 'available',
    bedrooms: 0,
    bathrooms: 2,
    area: 3000,
    location: 'San Francisco, CA',
    address: '555 Market Street, San Francisco, CA 94105',
    images: [
      'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800'
    ],
    features: ['Furnished', 'Meeting Rooms', 'Parking', 'High Speed Internet'],
    agentId: '1',
    createdAt: new Date().toISOString(),
    featured: false
  }
];

const defaultAgents = [
  { id: '1', name: 'Sarah Johnson', email: 'sarah@realestate.com', phone: '+1-555-0101', avatar: 'https://i.pravatar.cc/150?u=sarah', bio: 'Luxury property specialist with 15 years experience.' },
  { id: '2', name: 'Michael Chen', email: 'michael@realestate.com', phone: '+1-555-0102', avatar: 'https://i.pravatar.cc/150?u=michael', bio: 'Expert in urban properties and investment opportunities.' }
];

const defaultUsers = [
  { id: '1', email: 'admin@realestate.com', password: bcrypt.hashSync('admin123', 10), role: 'admin', name: 'Admin User' }
];

const defaultThemes = [
  {
    id: 'theme-modern',
    name: 'Modern Minimal',
    description: 'Clean, modern design with neutral tones and sharp lines',
    isActive: true,
    colors: {
      primary: '#0f172a', secondary: '#3b82f6', accent: '#06b6d4',
      background: '#ffffff', surface: '#f8fafc', text: '#0f172a',
      textSecondary: '#64748b', success: '#10b981', warning: '#f59e0b',
      error: '#ef4444', border: '#e2e8f0'
    },
    fonts: { heading: 'Inter, system-ui, sans-serif', body: 'Inter, system-ui, sans-serif' },
    layout: { borderRadius: '8px', headerStyle: 'solid', cardStyle: 'elevated', buttonStyle: 'rounded' },
    preview: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=400'
  },
  {
    id: 'theme-luxury',
    name: 'Luxury Gold',
    description: 'Elegant dark theme with gold accents for high-end properties',
    isActive: false,
    colors: {
      primary: '#1a1a1a', secondary: '#c9a227', accent: '#d4af37',
      background: '#0d0d0d', surface: '#1a1a1a', text: '#f5f5f5',
      textSecondary: '#a3a3a3', success: '#22c55e', warning: '#eab308',
      error: '#f87171', border: '#333333'
    },
    fonts: { heading: 'Playfair Display, Georgia, serif', body: 'Lato, system-ui, sans-serif' },
    layout: { borderRadius: '4px', headerStyle: 'transparent', cardStyle: 'bordered', buttonStyle: 'sharp' },
    preview: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=400'
  },
  {
    id: 'theme-nature',
    name: 'Nature Green',
    description: 'Fresh, eco-friendly theme with natural green tones',
    isActive: false,
    colors: {
      primary: '#14532d', secondary: '#16a34a', accent: '#84cc16',
      background: '#f0fdf4', surface: '#ffffff', text: '#14532d',
      textSecondary: '#4d7c0f', success: '#22c55e', warning: '#eab308',
      error: '#dc2626', border: '#bbf7d0'
    },
    fonts: { heading: 'Montserrat, system-ui, sans-serif', body: 'Open Sans, system-ui, sans-serif' },
    layout: { borderRadius: '16px', headerStyle: 'solid', cardStyle: 'soft', buttonStyle: 'pill' },
    preview: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=400'
  },
  {
    id: 'theme-ocean',
    name: 'Ocean Blue',
    description: 'Calming blue theme inspired by coastal properties',
    isActive: false,
    colors: {
      primary: '#0c4a6e', secondary: '#0284c7', accent: '#38bdf8',
      background: '#f0f9ff', surface: '#ffffff', text: '#0c4a6e',
      textSecondary: '#0369a1', success: '#0d9488', warning: '#f59e0b',
      error: '#e11d48', border: '#bae6fd'
    },
    fonts: { heading: 'Poppins, system-ui, sans-serif', body: 'Roboto, system-ui, sans-serif' },
    layout: { borderRadius: '12px', headerStyle: 'gradient', cardStyle: 'elevated', buttonStyle: 'rounded' },
    preview: 'https://images.unsplash.com/photo-1600047509807-ba8f04abd9b4?w=400'
  },
  {
    id: 'theme-classic',
    name: 'Classic Elegance',
    description: 'Timeless classic design with warm tones and traditional feel',
    isActive: false,
    colors: {
      primary: '#3f2e1e', secondary: '#8b5a2b', accent: '#c4a35a',
      background: '#faf6f1', surface: '#ffffff', text: '#3f2e1e',
      textSecondary: '#6b5344', success: '#4a7c59', warning: '#c17f2a',
      error: '#a0522d', border: '#e8d5c4'
    },
    fonts: { heading: 'Cormorant Garamond, Georgia, serif', body: 'Source Sans Pro, system-ui, sans-serif' },
    layout: { borderRadius: '6px', headerStyle: 'solid', cardStyle: 'classic', buttonStyle: 'classic' },
    preview: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=400'
  }
];

const defaultSettings = {
  siteName: 'EstateHub',
  tagline: 'Find Your Dream Property',
  contactEmail: 'contact@estatehub.com',
  contactPhone: '+1-800-ESTATE-1',
  address: '100 Real Estate Blvd, Suite 500, New York, NY 10001',
  socialLinks: {
    facebook: 'https://facebook.com/estatehub',
    twitter: 'https://twitter.com/estatehub',
    instagram: 'https://instagram.com/estatehub',
    linkedin: 'https://linkedin.com/company/estatehub'
  },
  heroTitle: 'Discover Your Perfect Home',
  heroSubtitle: 'Browse thousands of properties for sale and rent across the country',
  footerText: '© 2026 EstateHub. All rights reserved.'
};

// ==================== LOAD DATA FROM JSON FILES ====================
// Files are created automatically on first run if they don't exist

let properties = db.read('properties', defaultProperties);
let agents = db.read('agents', defaultAgents);
let users = db.read('users', defaultUsers);
let themes = db.read('themes', defaultThemes);
let siteSettings = db.read('settings', defaultSettings);

// Helper to persist changes
const saveProperties = () => db.write('properties', properties);
const saveAgents = () => db.write('agents', agents);
const saveUsers = () => db.write('users', users);
const saveThemes = () => db.write('themes', themes);
const saveSettings = () => db.write('settings', siteSettings);

// ==================== AUTH MIDDLEWARE ====================
const authMiddleware = (req, res, next) => {
  const authorization = req.headers.authorization || '';
  const token = authorization.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
};

const adminMiddleware = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });
  next();
};

// ==================== AUTH ROUTES ====================
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email);
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role, name: user.name },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
  res.json({ token, user: { id: user.id, email: user.email, role: user.role, name: user.name } });
});

app.get('/api/auth/me', authMiddleware, (req, res) => {
  const user = users.find(u => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ id: user.id, email: user.email, role: user.role, name: user.name });
});

// ==================== PROPERTIES ROUTES ====================
app.get('/api/properties', (req, res) => {
  let result = [...properties];
  const { type, status, minPrice, maxPrice, bedrooms, location, featured, search, sort } = req.query;

  if (type) result = result.filter(p => p.type === type);
  if (status) result = result.filter(p => p.status === status);
  if (featured === 'true') result = result.filter(p => p.featured);
  if (minPrice) result = result.filter(p => p.price >= Number(minPrice));
  if (maxPrice) result = result.filter(p => p.price <= Number(maxPrice));
  if (bedrooms) result = result.filter(p => p.bedrooms >= Number(bedrooms));
  if (location) result = result.filter(p => p.location.toLowerCase().includes(location.toLowerCase()));
  if (search) {
    const q = search.toLowerCase();
    result = result.filter(p =>
      p.title.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.location.toLowerCase().includes(q)
    );
  }

  if (sort === 'price-asc') result.sort((a, b) => a.price - b.price);
  else if (sort === 'price-desc') result.sort((a, b) => b.price - a.price);
  else if (sort === 'newest') result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  res.json(result);
});

app.get('/api/properties/:id', (req, res) => {
  const property = properties.find(p => p.id === req.params.id);
  if (!property) return res.status(404).json({ error: 'Property not found' });
  const agent = agents.find(a => a.id === property.agentId);
  res.json({ ...property, agent });
});

app.post('/api/properties', authMiddleware, adminMiddleware, (req, res) => {
  const newProperty = {
    id: String(Date.now()),
    ...req.body,
    createdAt: new Date().toISOString(),
    status: req.body.status || 'available'
  };
  properties.unshift(newProperty);
  saveProperties();
  res.status(201).json(newProperty);
});

app.put('/api/properties/:id', authMiddleware, adminMiddleware, (req, res) => {
  const index = properties.findIndex(p => p.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Property not found' });
  properties[index] = { ...properties[index], ...req.body, id: req.params.id };
  saveProperties();
  res.json(properties[index]);
});

app.delete('/api/properties/:id', authMiddleware, adminMiddleware, (req, res) => {
  const index = properties.findIndex(p => p.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Property not found' });
  properties.splice(index, 1);
  saveProperties();
  res.json({ message: 'Property deleted' });
});

// ==================== AGENTS ROUTES ====================
app.get('/api/agents', (req, res) => res.json(agents));

app.get('/api/agents/:id', (req, res) => {
  const agent = agents.find(a => a.id === req.params.id);
  if (!agent) return res.status(404).json({ error: 'Agent not found' });
  res.json(agent);
});

app.post('/api/agents', authMiddleware, adminMiddleware, (req, res) => {
  const newAgent = { id: String(Date.now()), ...req.body };
  agents.push(newAgent);
  saveAgents();
  res.status(201).json(newAgent);
});

app.put('/api/agents/:id', authMiddleware, adminMiddleware, (req, res) => {
  const index = agents.findIndex(a => a.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Agent not found' });
  agents[index] = { ...agents[index], ...req.body, id: req.params.id };
  saveAgents();
  res.json(agents[index]);
});

app.delete('/api/agents/:id', authMiddleware, adminMiddleware, (req, res) => {
  agents = agents.filter(a => a.id !== req.params.id);
  saveAgents();
  res.json({ message: 'Agent deleted' });
});

// ==================== THEMES ROUTES ====================
app.get('/api/themes', (req, res) => res.json(themes));

app.get('/api/themes/active', (req, res) => {
  const active = themes.find(t => t.isActive) || themes[0];
  res.json(active);
});

app.get('/api/themes/:id', (req, res) => {
  const theme = themes.find(t => t.id === req.params.id);
  if (!theme) return res.status(404).json({ error: 'Theme not found' });
  res.json(theme);
});

app.post('/api/themes', authMiddleware, adminMiddleware, (req, res) => {
  const newTheme = {
    id: 'theme-' + Date.now(),
    isActive: false,
    ...req.body
  };
  themes.push(newTheme);
  saveThemes();
  res.status(201).json(newTheme);
});

app.put('/api/themes/:id', authMiddleware, adminMiddleware, (req, res) => {
  const index = themes.findIndex(t => t.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Theme not found' });
  themes[index] = { ...themes[index], ...req.body, id: req.params.id };
  saveThemes();
  res.json(themes[index]);
});

app.post('/api/themes/:id/activate', authMiddleware, adminMiddleware, (req, res) => {
  themes = themes.map(t => ({ ...t, isActive: t.id === req.params.id }));
  saveThemes();
  const active = themes.find(t => t.isActive);
  res.json(active);
});

app.delete('/api/themes/:id', authMiddleware, adminMiddleware, (req, res) => {
  if (themes.length <= 1) return res.status(400).json({ error: 'Cannot delete the last theme' });
  const theme = themes.find(t => t.id === req.params.id);
  if (theme && theme.isActive) return res.status(400).json({ error: 'Cannot delete active theme. Activate another first.' });
  themes = themes.filter(t => t.id !== req.params.id);
  saveThemes();
  res.json({ message: 'Theme deleted' });
});

// ==================== SITE SETTINGS ====================
app.get('/api/settings', (req, res) => res.json(siteSettings));

app.put('/api/settings', authMiddleware, adminMiddleware, (req, res) => {
  siteSettings = { ...siteSettings, ...req.body };
  saveSettings();
  res.json(siteSettings);
});

// ==================== DASHBOARD STATS ====================
app.get('/api/dashboard/stats', authMiddleware, adminMiddleware, (req, res) => {
  res.json({
    totalProperties: properties.length,
    forSale: properties.filter(p => p.type === 'sale').length,
    forRent: properties.filter(p => p.type === 'rent').length,
    featured: properties.filter(p => p.featured).length,
    totalAgents: agents.length,
    totalThemes: themes.length,
    activeTheme: (themes.find(t => t.isActive) || {}).name || 'None'
  });
});

// ==================== CONTACT / INQUIRY ====================
app.post('/api/inquiries', (req, res) => {
  // Optionally save inquiries to a JSON file too
  const inquiries = db.read('inquiries', []);
  inquiries.unshift({
    id: String(Date.now()),
    ...req.body,
    createdAt: new Date().toISOString()
  });
  db.write('inquiries', inquiries);
  console.log('New inquiry saved');
  res.status(201).json({ message: 'Inquiry received. We will contact you soon.' });
});

// ==================== LISTING PARTNERS & JAIPUR AGGREGATOR ROUTES ====================
app.get('/api/partners', async (req, res) => {
  try {
    const partners = partnersService.getPartners();
    const { properties, meta } = await partnersService.getAggregatedJaipurProperties();
    const enrichedPartners = partners.map(partner => {
      const partnerProps = properties.filter(p => p.partnerId === partner.id);
      return {
        ...partner,
        jaipurListingCount: partnerProps.length
      };
    });
    res.json({ partners: enrichedPartners, meta });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to load listing partners' });
  }
});

app.get('/api/partners/properties', async (req, res) => {
  try {
    const result = await partnersService.getAggregatedJaipurProperties(req.query);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to fetch Jaipur aggregator properties' });
  }
});

app.post('/api/partners/test-free-api', async (req, res) => {
  try {
    const results = await partnersService.testFreeApis();
    res.json({ results, testedAt: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Free API check failed' });
  }
});

app.get('/api/partners/recommendations', (req, res) => {
  res.json(partnersService.getRecommendations());
});

app.post('/api/partners/recommendations', async (req, res) => {
  try {
    const record = await partnersService.createRecommendation(req.body);
    res.status(201).json(record);
  } catch (err) {
    res.status(err.statusCode || 500).json({ error: err.message || 'Failed to save recommendation' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    storage: 'JSON files',
    dataDir: db.DATA_DIR,
    timestamp: new Date().toISOString()
  });
});

// ==================== PRODUCTION WEB APP ====================
// Vite builds are served by the same process as the API so the app can run
// on platforms that expose one HTTP port (including Wasmer deployments).
const clientDist = path.join(__dirname, '..', 'client', 'dist');
const adminDist = path.join(__dirname, '..', 'admin', 'dist');

const staticOptions = {
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('sw.js')) {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    } else if (filePath.endsWith('.webmanifest')) {
      res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache');
    }
  }
};

app.use('/admin', express.static(adminDist, staticOptions));
app.use(express.static(clientDist, staticOptions));

// BrowserRouter needs the application shell for deep links. Never return an
// HTML shell for an unknown API URL.
app.get('/admin', (req, res) => res.redirect(301, '/admin/'));
app.get('/admin/*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(adminDist, 'index.html'), err => err && next(err));
});

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return res.status(404).json({ error: 'API route not found' });
  res.sendFile(path.join(clientDist, 'index.html'), err => err && next(err));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Real Estate app running on http://0.0.0.0:${PORT}`);
  console.log(`📁 Data stored securely in: ${db.DATA_DIR}`);
  console.log(`📧 Admin login: admin@realestate.com / admin123`);
});
