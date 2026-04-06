# Frontend - README

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- Backend API running on http://localhost:5000

### Installation

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Configuration**
   Create a `.env` file in the frontend directory:
   ```env
   REACT_APP_API_URL=http://localhost:5000/api
   ```

3. **Start Development Server**
   ```bash
   npm start
   ```

   The application will open at `http://localhost:3000`

4. **Production Build**
   ```bash
   npm run build
   ```

## Project Structure

```
src/
├── components/      # Reusable React components
├── pages/           # Page components (Login, Dashboard, Orders)
├── services/        # API service layer
├── contexts/        # React Context for state management
├── utils/           # Custom hooks and utilities
├── styles/          # CSS stylesheets
├── App.js           # Main app component
└── index.js         # React entry point
```

## Key Components

### Pages
- **LoginPage**: User authentication
- **DashboardPage**: Operational dashboard with metrics
- **OrdersPage**: Order management and tracking

### Components
- **Navigation**: Main navigation bar
- **ProtectedRoute**: Route protection with RBAC

### Services
- **apiService**: Centralized HTTP client with Axios

### Context
- **AuthContext**: Global authentication state management

## Features

✅ User authentication (Login/Register)
✅ Role-based routing
✅ Real-time operational dashboard
✅ Order tracking and management
✅ Status updates with audit trail
✅ Delayed order management
✅ Responsive design
✅ Error handling and validation

## Authentication Flow

1. User logs in with email/password
2. Backend returns JWT token and user info
3. Token stored in localStorage
4. Token added to all API requests
5. Automatic logout on token expiry

## Styling

- **Global Styles**: App.css
- **Component-specific**: Separate CSS files in styles/
- **Responsive**: Mobile-first design
- **Color Scheme**: Professional blue/purple palette

## State Management

Using React Context API for:
- User authentication
- User profile and role
- Global error handling
- Loading states

## API Integration

All API calls go through `apiService`:
- Authentication endpoints
- Order management endpoints
- Dashboard and reporting endpoints

## Build & Deployment

### Development
```bash
npm start
```

### Production Build
```bash
npm run build
```

### Deploy to Server
```bash
# Build
npm run build

# Serve from build/ directory using any static server
# e.g., with Python: python -m http.server
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Performance

- Lazy loading ready
- Code splitting support
- Optimized re-renders with Context API
- CSS minimization in production

## Support

See main README.md for full documentation and API details.
