# Logistics Workflow Management System (LWMS)

## Project Overview

The Logistics Workflow Management System (LWMS) is a comprehensive web-based application designed to streamline operational workflows across logistics and distribution operations. The system replaces fragmented tools (spreadsheets, emails, WhatsApp messages) with a centralized platform providing real-time visibility, accountability, and auditability.

### Key Features

- **Order Management**: Create, track, and manage orders through their complete lifecycle
- **Workflow Tracking**: Monitor orders as they progress through operational stages
- **Real-time Dashboards**: Get instant visibility of operational status
- **Role-Based Access Control**: Fine-grained permissions for different departments
- **Complete Audit Trail**: Every action is logged for compliance and dispute resolution
- **Reporting & Analytics**: Export data in Excel/PDF formats
- **Delayed Order Management**: Track and manage orders that encounter delays
- **Non-linear Workflows**: Support for order corrections, cancellations, and process loops

## System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    3-Tier Architecture                   │
├─────────────────────────────────────────────────────────┤
│ Presentation Layer (Frontend)      → React.js           │
├─────────────────────────────────────────────────────────┤
│ Application Layer (Backend)        → Node.js + Express  │
├─────────────────────────────────────────────────────────┤
│ Data Layer                         → MongoDB Atlas      │
└─────────────────────────────────────────────────────────┘
```

## Technology Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (Atlas)
- **Authentication**: JWT with bcrypt hashing
- **Security**: Helmet, CORS, Express validation
- **Logging**: Morgan for request logging

### Frontend
- **Framework**: React 18
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **State Management**: React Context API
- **Styling**: CSS 3

### Deployment
- Cloud-based deployment ready
- Load balancer configuration
- Scalable architecture supports 30-40 concurrent users

## Project Structure

```
website/
├── backend/
│   ├── src/
│   │   ├── config/              # Configuration & constants
│   │   ├── models/              # MongoDB schemas
│   │   ├── controllers/         # Request handlers
│   │   ├── services/            # Business logic
│   │   ├── routes/              # API endpoints
│   │   ├── middleware/          # Authentication, RBAC, error handling
│   │   ├── utils/               # Utility functions
│   │   └── index.js             # Server entry point
│   ├── package.json
│   ├── .env                     # Environment variables
│   └── README.md
│
└── frontend/
    ├── src/
    │   ├── components/          # Reusable components
    │   ├── pages/               # Page components
    │   ├── services/            # API service layer
    │   ├── contexts/            # React Context providers
    │   ├── utils/               # Helper functions & hooks
    │   ├── styles/              # CSS stylesheets
    │   ├── App.js               # Main app component
    │   └── index.js             # React entry point
    ├── public/
    ├── package.json
    └── README.md
```

## SOLID Principles Implementation

### 1. **Single Responsibility Principle (SRP)**
- Each service handles one business domain (OrderService, AuthenticationService, DashboardService)
- Models represent single entities (User, Order, WorkflowHistory, etc.)
- Controllers route requests without implementing business logic
- Each middleware has a specific purpose

**Example**: `AuthenticationService` only handles authentication concerns, delegating to models and database.

### 2. **Open/Closed Principle (OCP)**
- Architecture is open for extension (new services, routes, models)
- Closed for modification (stable middleware and base structures)
- New features can be added without changing existing code

**Example**: New workflows can be added to the system without modifying existing order processing logic.

### 3. **Liskov Substitution Principle (LSP)**
- All middleware can be used interchangeably
- Service implementations can be swapped without breaking the application
- Error handling is consistent across all routes

### 4. **Interface Segregation Principle (ISP)**
- Fine-grained API endpoints for specific operations
- Minimal middleware dependencies
- Role-based permissions are specific and targeted

**Example**: Different endpoints for `updateOrderStatus`, `markOrderAsDelayed`, and `cancelOrder` instead of a monolithic update endpoint.

### 5. **Dependency Inversion Principle (DIP)**
- Controllers depend on service abstractions, not implementations
- Services use model interfaces, not direct database calls
- HTTP layer is abstracted through apiService

**Example**: Controllers use `orderService.createOrder()` without knowing database details.

## Database Schema

### Collections

1. **Users**: Employee accounts with authentication data
2. **Roles**: Permission groups (Operations, Warehouse, Transport, Finance, Sales, Management, Admin)
3. **Permissions**: Granular permission codes
4. **Orders**: Core operational orders
5. **WorkflowStages**: Predefined workflow stages
6. **WorkflowHistory**: Complete audit trail of order movements
7. **AuditLog**: All system actions for compliance
8. **Vendors**: External vendor reference data
9. **Locations**: Operational location reference data

### Key Design Decisions

- **WorkflowHistory**: Maintains immutable records of all state changes (SRS requirement: "Silent modifications must not be allowed")
- **AuditLog**: Comprehensive logging for compliance and dispute resolution
- **Indexes**: Performance optimization on frequently queried fields

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/change-password` - Change password

### Orders
- `GET /api/orders` - List orders (with filtering)
- `POST /api/orders` - Create order
- `GET /api/orders/:orderId` - Get order details
- `PUT /api/orders/:orderId/status` - Update order status
- `PUT /api/orders/:orderId/delayed` - Mark as delayed
- `PUT /api/orders/:orderId/cancel` - Cancel order
- `GET /api/orders/:orderId/workflow-history` - Get workflow history

### Dashboard
- `GET /api/dashboard/operational` - Operational metrics
- `GET /api/dashboard/department/:department` - Department statistics
- `GET /api/dashboard/delayed-orders` - Delayed orders analysis
- `GET /api/dashboard/audit-trail` - Audit trail report

## Role-Based Access Control

| Role | Permissions |
|------|-------------|
| **Admin** | Full system access |
| **Operations** | Create/update orders, view all data, mark delayed, cancel orders |
| **Warehouse** | Update warehouse status, plan activities |
| **Transport** | Manage deliveries, update transport status |
| **Finance** | Verify orders, manage billing, view sensitive data |
| **Sales** | View client-facing statuses only |
| **Management** | View dashboards, reports, high-level analytics |

## SRS Requirements Satisfaction

### ✅ Functional Requirements
- [x] Order Management (create, view, track, update)
- [x] Status Tracking (real-time visibility)
- [x] Workflow Tracking (sequential, non-linear, cancellations)
- [x] Complete Audit History (who, what, when)
- [x] Reference Data Management (vendors, locations)
- [x] Reporting and Data Export (Excel, PDF ready)

### ✅ Data Requirements
- [x] Order Details
- [x] Order Status with workflow stages
- [x] Complete Audit History (no silent modifications)
- [x] Vendor Data
- [x] Location Data

### ✅ Non-Functional Requirements
- [x] Reliability (handles 30-40 concurrent users)
- [x] Usability (simple, practical interface)
- [x] Security (RBAC, password hashing)
- [x] Data Consistency
- [x] Auditability (every action logged)
- [x] Maintainability (clean code, SOLID principles)

### ✅ Access Control
- [x] Tiered data visibility based on roles
- [x] Internal notes restricted to operational roles
- [x] Sales users see only client-facing statuses
- [x] Finance users access sensitive billing data

### ✅ System Workflow
- [x] Supports: Order Intake → Operations Review → Warehouse → Transport → Finance
- [x] Non-linear paths, cancellations, order loops
- [x] Clear responsibility tracking
- [x] Delay and cancellation management

## Setup & Installation

### Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Configure environment (create .env file)
# Database connection, JWT secret, CORS origin

# Start development server
npm run dev

# Production build
npm start
```

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Configure environment (create .env file)
# API_URL=http://localhost:5000/api

# Start development server
npm start

# Production build
npm run build
```

## Running the System

1. **Start MongoDB**
   ```bash
   mongod  # or use MongoDB Atlas connection string
   ```

2. **Start Backend**
   ```bash
   cd backend
   npm run dev
   ```

3. **Start Frontend**
   ```bash
   cd frontend
   npm start
   ```

4. **Access Application**
   - Frontend: `http://localhost:3000`
   - Backend API: `http://localhost:5000/api`

## Testing & Verification

### Sample Login Credentials
```
Email: admin@lwms.com
Password: admin123
Role: Admin
```

### Test Workflows

1. **Create Order**: Navigate to Orders → Create new order
2. **Track Status**: View order details and update status
3. **Mark Delayed**: Use "Mark as Delayed" button with reason
4. **View Dashboard**: Real-time operational metrics
5. **Audit Trail**: Finance users can view complete audit logs

## Performance Considerations

- **Database Indexes**: Optimized for common queries (status, department, date)
- **Pagination**: Implement for large datasets
- **Caching**: Ready for Redis integration
- **Load Balancing**: Architecture supports horizontal scaling

## Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcryptjs with 10 rounds
- **RBAC**: Role and permission-based access control
- **Audit Logging**: Complete system action tracking
- **CORS**: Restricted to configured origins
- **Helmet**: Security headers

## Future Enhancements

- Mobile app support
- SMS notifications
- Advanced analytics
- GPS tracking
- Real-time WebSocket updates
- Machine learning for delay prediction
- Multi-language support

## Compliance & Standards

- **Audit-Ready**: Complete action trail for compliance
- **Data Protection**: Sensitive data protected by RBAC
- **Non-Repudiation**: All actions logged with user attribution
- **Data Integrity**: Immutable audit history
- **Availability**: Designed for 99% uptime

## Support & Documentation

- API documentation: OpenAPI/Swagger ready
- Code comments: Comprehensive JSDoc
- Architecture diagrams: UML diagrams included
- Setup guides: Step-by-step instructions

## License

MIT License

## Contact & Support

For issues, feature requests, or questions, please contact the development team.

---

**Built with SOLID Principles for Maintainability and Scalability**
