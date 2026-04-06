-- =========================================
-- LWMS Database Schema - PostgreSQL/Supabase
-- =========================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =========================================
-- ENUM TYPES
-- =========================================
CREATE TYPE role_enum AS ENUM ('Admin', 'Operations', 'Finance', 'Sales', 'Vendor', 'Customer');
CREATE TYPE permission_category_enum AS ENUM ('Create', 'Read', 'Update', 'Delete', 'Approve', 'Reports', 'Settings');
CREATE TYPE order_status_enum AS ENUM ('Created', 'Assigned', 'Processing', 'Dispatched', 'In Transit', 'Delivered', 'Cancelled', 'Delayed');
CREATE TYPE workflow_stage_enum AS ENUM ('Order Intake', 'Warehouse Planning', 'Transport Coordination', 'Finance Billing');
CREATE TYPE action_type_enum AS ENUM ('CREATE', 'READ', 'UPDATE', 'DELETE', 'LOGIN', 'STATUS_CHANGE', 'APPROVE');

-- =========================================
-- ROLE TABLE
-- =========================================
CREATE TABLE roles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name role_enum UNIQUE NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- PERMISSION TABLE
-- =========================================
CREATE TABLE permissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  category permission_category_enum NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- ROLE-PERMISSION JUNCTION TABLE (Many-to-Many)
-- =========================================
CREATE TABLE role_permissions (
  role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  permission_id UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_id)
);

-- =========================================
-- USER TABLE
-- =========================================
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  phone VARCHAR(20),
  password_hash VARCHAR(255) NOT NULL,
  role_id UUID NOT NULL REFERENCES roles(id) ON DELETE RESTRICT,
  is_active BOOLEAN DEFAULT true,
  last_login TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- VENDOR TABLE
-- =========================================
CREATE TABLE vendors (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vendor_name VARCHAR(255) NOT NULL,
  contact_person VARCHAR(255),
  email VARCHAR(255),
  phone VARCHAR(20),
  address TEXT,
  city VARCHAR(100),
  state VARCHAR(100),
  postal_code VARCHAR(20),
  country VARCHAR(100),
  vendor_type VARCHAR(50),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- LOCATION TABLE
-- =========================================
CREATE TABLE locations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  region VARCHAR(100),
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  address TEXT,
  city VARCHAR(100),
  state VARCHAR(100),
  postal_code VARCHAR(20),
  country VARCHAR(100),
  warehouse_type VARCHAR(50),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- WORKFLOW STAGE TABLE
-- =========================================
CREATE TABLE workflow_stages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name workflow_stage_enum NOT NULL,
  description TEXT,
  stage_order INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- ORDER TABLE (Main Entity)
-- =========================================
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id VARCHAR(100) NOT NULL UNIQUE,
  order_details TEXT,
  responsible_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  vendor_id UUID REFERENCES vendors(id) ON DELETE SET NULL,
  location_id UUID REFERENCES locations(id) ON DELETE SET NULL,
  responsible_department VARCHAR(100) NOT NULL,
  internal_notes TEXT,
  current_status order_status_enum DEFAULT 'Created',
  current_stage workflow_stage_enum DEFAULT 'Order Intake',
  is_delayed BOOLEAN DEFAULT false,
  delay_reason TEXT,
  cancel_reason TEXT,
  proposed_delivery_date TIMESTAMP WITH TIME ZONE,
  actual_delivery_date TIMESTAMP WITH TIME ZONE,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- WORKFLOW HISTORY TABLE (Audit Trail)
-- =========================================
CREATE TABLE workflow_histories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  stage_id UUID NOT NULL REFERENCES workflow_stages(id) ON DELETE RESTRICT,
  previous_stage workflow_stage_enum,
  current_stage workflow_stage_enum,
  previous_status order_status_enum,
  current_status order_status_enum,
  changed_by UUID REFERENCES users(id) ON DELETE SET NULL,
  change_reason TEXT,
  notes TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- AUDIT LOG TABLE (Complete Audit Trail)
-- =========================================
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  user_name VARCHAR(255),
  action_type action_type_enum NOT NULL,
  entity_type VARCHAR(100) NOT NULL,
  entity_id VARCHAR(255),
  entity_name VARCHAR(255),
  previous_values JSONB,
  new_values JSONB,
  status VARCHAR(50),
  ip_address VARCHAR(45),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- INDEXES FOR PERFORMANCE
-- =========================================

-- User indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role_id ON users(role_id);
CREATE INDEX idx_users_is_active ON users(is_active);

-- Order indexes
CREATE INDEX idx_orders_status ON orders(current_status);
CREATE INDEX idx_orders_responsible_user ON orders(responsible_user_id);
CREATE INDEX idx_orders_vendor ON orders(vendor_id);
CREATE INDEX idx_orders_location ON orders(location_id);
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX idx_orders_is_delayed ON orders(is_delayed);
CREATE INDEX idx_orders_status_created ON orders(current_status, created_at DESC);

-- Workflow History indexes
CREATE INDEX idx_workflow_histories_order ON workflow_histories(order_id);
CREATE INDEX idx_workflow_histories_created ON workflow_histories(created_at DESC);

-- Audit Log indexes
CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action_type);
CREATE INDEX idx_audit_logs_created ON audit_logs(created_at DESC);

-- Permission indexes
CREATE INDEX idx_permissions_category ON permissions(category);

-- Vendor indexes
CREATE INDEX idx_vendors_is_active ON vendors(is_active);

-- Location indexes
CREATE INDEX idx_locations_is_active ON locations(is_active);

-- =========================================
-- INSERT INITIAL DATA
-- =========================================

-- Insert default roles
INSERT INTO roles (name, description) VALUES
('Admin', 'Full system access and administration'),
('Operations', 'Manage order operations and workflow'),
('Finance', 'Financial approvals and billing'),
('Sales', 'Sales and customer management'),
('Vendor', 'Vendor access for their orders'),
('Customer', 'Customer view for their orders')
ON CONFLICT (name) DO NOTHING;

-- Insert default permissions
INSERT INTO permissions (name, category, description) VALUES
('Create Order', 'Create', 'Create new orders'),
('Read Orders', 'Read', 'View orders'),
('Update Order', 'Update', 'Modify order details'),
('Delete Order', 'Delete', 'Delete orders'),
('Approve Order', 'Approve', 'Approve pending orders'),
('Change Status', 'Update', 'Change order status'),
('View Reports', 'Reports', 'Access reporting dashboard'),
('Manage Users', 'Settings', 'User management'),
('Manage Roles', 'Settings', 'Role and permission settings'),
('View Audit', 'Read', 'Access audit logs')
ON CONFLICT DO NOTHING;

-- Insert workflow stages
INSERT INTO workflow_stages (name, description, stage_order) VALUES
('Order Intake', 'Initial order creation and intake', 1),
('Warehouse Planning', 'Planning and warehouse processing', 2),
('Transport Coordination', 'Transport and delivery coordination', 3),
('Finance Billing', 'Financial settlement and billing', 4)
ON CONFLICT DO NOTHING;

-- =========================================
-- CREATE FUNCTION FOR UPDATED_AT TIMESTAMP
-- =========================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- =========================================
-- CREATE TRIGGERS FOR UPDATED_AT
-- =========================================
CREATE TRIGGER update_roles_updated_at BEFORE UPDATE
    ON roles FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_users_updated_at BEFORE UPDATE
    ON users FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_permissions_updated_at BEFORE UPDATE
    ON permissions FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_orders_updated_at BEFORE UPDATE
    ON orders FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_vendors_updated_at BEFORE UPDATE
    ON vendors FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_locations_updated_at BEFORE UPDATE
    ON locations FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_workflow_stages_updated_at BEFORE UPDATE
    ON workflow_stages FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_workflow_histories_updated_at BEFORE UPDATE
    ON workflow_histories FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
