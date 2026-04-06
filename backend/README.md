# Backend API - README

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### Installation

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Configuration**
   Create a `.env` file in the backend directory:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/lwms
   JWT_SECRET=your_jwt_secret_key_change_this
   JWT_EXPIRY=7d
   CORS_ORIGIN=http://localhost:3000
   ```

3. **Start Server**
   ```bash
   # Development mode with auto-reload
   npm run dev

   # Production mode
   npm start
   ```

The server will start on `http://localhost:5000`

## API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication
All protected endpoints require JWT token in Authorization header:
```
Authorization: Bearer <token>
```

## Project Structure

```
src/
├── config/          # Database and constants
├── models/          # MongoDB models
├── controllers/     # Request handlers
├── services/        # Business logic
├── routes/          # API routes
├── middleware/      # Auth, RBAC, error handling
├── utils/           # Helper functions
└── index.js         # Server entry point
```

## Key Features

✅ JWT-based authentication
✅ Role-based access control (RBAC)
✅ Complete audit logging
✅ Comprehensive error handling
✅ Request validation
✅ Security headers (Helmet)
✅ CORS enabled
✅ Morgan logging

## Database Models

- **User**: Employee accounts
- **Role**: Permission groups
- **Permission**: Granular permissions
- **Order**: Operational orders
- **WorkflowStage**: Workflow stages
- **WorkflowHistory**: Order movement audit trail
- **AuditLog**: System action logging
- **Vendor**: Vendor reference data
- **Location**: Location reference data

## SOLID Principles

- **S**ingle Responsibility: Each service handles one domain
- **O**pen/Closed: Open for extension, closed for modification
- **L**iskov Substitution: Consistent middleware interfaces
- **I**nterface Segregation: Granular, specific endpoints
- **D**ependency Inversion: Depend on abstractions

## Testing

```bash
npm test
```

## Deployment

For production deployment:
1. Set `NODE_ENV=production`
2. Use strong JWT_SECRET
3. Configure MongoDB Atlas connection
4. Set appropriate CORS_ORIGIN
5. Deploy using PM2 or Docker

## Support

See main README.md for full documentation.
