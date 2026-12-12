# EstateHub API Documentation

**Base URL:** `http://localhost:5000`  
**Content-Type:** `application/json`

---

## Authentication

Most write operations require a JWT token.

**How to authenticate:**
1. Login via `POST /api/auth/login`
2. Include the token in subsequent requests:

```
Authorization: Bearer <your_token>
```

**Demo Admin Credentials:**
- Email: `admin@realestate.com`
- Password: `admin123`

---

## Endpoints Overview

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/login` | No | Admin login |
| GET | `/api/auth/me` | Yes | Get current user |
| GET | `/api/properties` | No | List / filter properties |
| GET | `/api/properties/:id` | No | Get single property |
| POST | `/api/properties` | Admin | Create property |
| PUT | `/api/properties/:id` | Admin | Update property |
| DELETE | `/api/properties/:id` | Admin | Delete property |
| GET | `/api/agents` | No | List agents |
| GET | `/api/agents/:id` | No | Get single agent |
| POST | `/api/agents` | Admin | Create agent |
| PUT | `/api/agents/:id` | Admin | Update agent |
| DELETE | `/api/agents/:id` | Admin | Delete agent |
| GET | `/api/themes` | No | List all themes |
| GET | `/api/themes/active` | No | Get active theme |
| GET | `/api/themes/:id` | No | Get single theme |
| POST | `/api/themes` | Admin | Create theme |
| PUT | `/api/themes/:id` | Admin | Update theme |
| POST | `/api/themes/:id/activate` | Admin | Activate theme |
| DELETE | `/api/themes/:id` | Admin | Delete theme |
| GET | `/api/settings` | No | Get site settings |
| PUT | `/api/settings` | Admin | Update site settings |
| GET | `/api/dashboard/stats` | Admin | Dashboard statistics |
| POST | `/api/inquiries` | No | Submit contact/inquiry |
| GET | `/api/health` | No | Health check |

---

## 1. Authentication

### POST `/api/auth/login`

Login and receive a JWT token.

**Request Body:**
```json
{
  "email": "admin@realestate.com",
  "password": "admin123"
}
```

**Success Response (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "1",
    "email": "admin@realestate.com",
    "role": "admin",
    "name": "Admin User"
  }
}
```

**Error Response (401):**
```json
{
  "error": "Invalid credentials"
}
```

---

### GET `/api/auth/me`

Get the currently authenticated user.

**Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200):**
```json
{
  "id": "1",
  "email": "admin@realestate.com",
  "role": "admin",
  "name": "Admin User"
}
```

---

## 2. Properties

### GET `/api/properties`

List properties with optional filters.

**Query Parameters:**

| Param | Type | Description |
|-------|------|-------------|
| `type` | string | `sale` or `rent` |
| `status` | string | `available`, `sold`, `rented` |
| `featured` | string | `true` to show only featured |
| `minPrice` | number | Minimum price |
| `maxPrice` | number | Maximum price |
| `bedrooms` | number | Minimum bedrooms |
| `location` | string | Location search (partial match) |
| `search` | string | Search in title, description, location |
| `sort` | string | `newest`, `price-asc`, `price-desc` |

**Example:**
```
GET /api/properties?type=sale&featured=true&sort=price-desc
```

**Success Response (200):**
```json
[
  {
    "id": "1",
    "title": "Modern Luxury Villa with Ocean View",
    "description": "Stunning 5-bedroom villa...",
    "price": 2500000,
    "type": "sale",
    "status": "available",
    "bedrooms": 5,
    "bathrooms": 4,
    "area": 4500,
    "location": "Malibu, CA",
    "address": "123 Ocean Drive, Malibu, CA 90265",
    "images": ["https://...", "https://..."],
    "features": ["Pool", "Ocean View", "Garage"],
    "agentId": "1",
    "createdAt": "2026-12-12T04:00:00.000Z",
    "featured": true
  }
]
```

---

### GET `/api/properties/:id`

Get a single property with agent details.

**Success Response (200):**
```json
{
  "id": "1",
  "title": "Modern Luxury Villa with Ocean View",
  "price": 2500000,
  "type": "sale",
  "...": "...",
  "agent": {
    "id": "1",
    "name": "Sarah Johnson",
    "email": "sarah@realestate.com",
    "phone": "+1-555-0101",
    "avatar": "https://...",
    "bio": "Luxury property specialist..."
  }
}
```

**Error Response (404):**
```json
{ "error": "Property not found" }
```

---

### POST `/api/properties`

Create a new property. **Requires Admin auth.**

**Request Body:**
```json
{
  "title": "New Property Title",
  "description": "Property description here",
  "price": 500000,
  "type": "sale",
  "status": "available",
  "bedrooms": 3,
  "bathrooms": 2,
  "area": 1800,
  "location": "Los Angeles, CA",
  "address": "123 Main St, Los Angeles, CA",
  "images": ["https://example.com/image1.jpg"],
  "features": ["Garage", "Garden"],
  "agentId": "1",
  "featured": false
}
```

**Success Response (201):** Returns the created property object.

---

### PUT `/api/properties/:id`

Update an existing property. **Requires Admin auth.**

**Request Body:** Same fields as create (only include fields to update).

**Success Response (200):** Returns the updated property object.

---

### DELETE `/api/properties/:id`

Delete a property. **Requires Admin auth.**

**Success Response (200):**
```json
{ "message": "Property deleted" }
```

---

## 3. Agents

### GET `/api/agents`

List all agents.

**Success Response (200):**
```json
[
  {
    "id": "1",
    "name": "Sarah Johnson",
    "email": "sarah@realestate.com",
    "phone": "+1-555-0101",
    "avatar": "https://i.pravatar.cc/150?u=sarah",
    "bio": "Luxury property specialist with 15 years experience."
  }
]
```

---

### GET `/api/agents/:id`

Get a single agent.

---

### POST `/api/agents`

Create an agent. **Requires Admin auth.**

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@realestate.com",
  "phone": "+1-555-0199",
  "avatar": "https://i.pravatar.cc/150?u=john",
  "bio": "Experienced real estate agent."
}
```

---

### PUT `/api/agents/:id`

Update an agent. **Requires Admin auth.**

---

### DELETE `/api/agents/:id`

Delete an agent. **Requires Admin auth.**

---

## 4. Themes

### GET `/api/themes`

List all available themes.

**Success Response (200):**
```json
[
  {
    "id": "theme-modern",
    "name": "Modern Minimal",
    "description": "Clean, modern design with neutral tones",
    "isActive": true,
    "colors": {
      "primary": "#0f172a",
      "secondary": "#3b82f6",
      "accent": "#06b6d4",
      "background": "#ffffff",
      "surface": "#f8fafc",
      "text": "#0f172a",
      "textSecondary": "#64748b",
      "success": "#10b981",
      "warning": "#f59e0b",
      "error": "#ef4444",
      "border": "#e2e8f0"
    },
    "fonts": {
      "heading": "Inter, system-ui, sans-serif",
      "body": "Inter, system-ui, sans-serif"
    },
    "layout": {
      "borderRadius": "8px",
      "headerStyle": "solid",
      "cardStyle": "elevated",
      "buttonStyle": "rounded"
    }
  }
]
```

---

### GET `/api/themes/active`

Get the currently active theme (used by the public website).

---

### GET `/api/themes/:id`

Get a single theme by ID.

---

### POST `/api/themes`

Create a new theme. **Requires Admin auth.**

**Request Body:**
```json
{
  "name": "My Custom Theme",
  "description": "A custom theme description",
  "colors": {
    "primary": "#1a1a2e",
    "secondary": "#e94560",
    "accent": "#0f3460",
    "background": "#ffffff",
    "surface": "#f5f5f5",
    "text": "#1a1a2e",
    "textSecondary": "#666666",
    "success": "#10b981",
    "warning": "#f59e0b",
    "error": "#ef4444",
    "border": "#e0e0e0"
  },
  "fonts": {
    "heading": "Poppins, system-ui, sans-serif",
    "body": "Roboto, system-ui, sans-serif"
  },
  "layout": {
    "borderRadius": "12px",
    "headerStyle": "gradient",
    "cardStyle": "elevated",
    "buttonStyle": "rounded"
  }
}
```

---

### PUT `/api/themes/:id`

Update a theme. **Requires Admin auth.**

---

### POST `/api/themes/:id/activate`

Activate a theme (deactivates all others). **Requires Admin auth.**

**Success Response (200):** Returns the activated theme object.

---

### DELETE `/api/themes/:id`

Delete a theme. **Requires Admin auth.**

**Rules:**
- Cannot delete the last remaining theme
- Cannot delete the currently active theme (activate another first)

**Error Examples:**
```json
{ "error": "Cannot delete the last theme" }
{ "error": "Cannot delete active theme. Activate another first." }
```

---

## 5. Site Settings

### GET `/api/settings`

Get public site settings.

**Success Response (200):**
```json
{
  "siteName": "EstateHub",
  "tagline": "Find Your Dream Property",
  "contactEmail": "contact@estatehub.com",
  "contactPhone": "+1-800-ESTATE-1",
  "address": "100 Real Estate Blvd, Suite 500, New York, NY 10001",
  "heroTitle": "Discover Your Perfect Home",
  "heroSubtitle": "Browse thousands of properties for sale and rent across the country",
  "footerText": "© 2026 EstateHub. All rights reserved."
}
```

---

### PUT `/api/settings`

Update site settings. **Requires Admin auth.**

**Request Body:** Any subset of the settings fields above.

---

## 6. Dashboard

### GET `/api/dashboard/stats`

Get admin dashboard statistics. **Requires Admin auth.**

**Success Response (200):**
```json
{
  "totalProperties": 5,
  "forSale": 3,
  "forRent": 2,
  "featured": 3,
  "totalAgents": 2,
  "totalThemes": 5,
  "activeTheme": "Modern Minimal"
}
```

---

## 7. Inquiries

### POST `/api/inquiries`

Submit a contact form or property inquiry. **No auth required.**

**Request Body:**
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "phone": "+1-555-1234",
  "message": "I'm interested in this property.",
  "propertyId": "1",
  "propertyTitle": "Modern Luxury Villa with Ocean View"
}
```

**Success Response (201):**
```json
{
  "message": "Inquiry received. We will contact you soon."
}
```

Inquiries are saved to `server/data/inquiries.json`.

---

## 8. Health Check

### GET `/api/health`

Check if the API is running.

**Success Response (200):**
```json
{
  "status": "ok",
  "storage": "JSON files",
  "dataDir": "/path/to/server/data",
  "timestamp": "2026-12-12T10:00:00.000Z"
}
```

---

## Error Responses

| Status | Meaning |
|--------|---------|
| 400 | Bad request / validation error |
| 401 | Unauthorized (missing or invalid token) |
| 403 | Forbidden (not admin) |
| 404 | Resource not found |
| 500 | Server error |

All errors follow this format:
```json
{
  "error": "Error message here"
}
```

---

## Example: Full Auth Flow

```bash
# 1. Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@realestate.com","password":"admin123"}'

# 2. Use token to create a property
curl -X POST http://localhost:5000/api/properties \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "title": "Test Property",
    "description": "A test listing",
    "price": 300000,
    "type": "sale",
    "bedrooms": 2,
    "bathrooms": 1,
    "area": 1200,
    "location": "Chicago, IL",
    "images": [],
    "features": []
  }'
```

---

## Notes

- Data is stored in JSON files under `server/data/`
- The public website polls `/api/themes/active` every 30 seconds for live theme updates
- JWT tokens expire after **24 hours**
