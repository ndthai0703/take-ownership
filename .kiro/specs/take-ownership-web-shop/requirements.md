# Requirements Document

## Introduction

Take Ownership is a web shop for refurbished laptops, phones, and tablets. The system consists of a customer-facing **Store** and an **Admin** area for the shop owner. Each device displays its condition grade (A, B, C, or Parts) and battery health (0-100%), enabling informed purchasing decisions.

## Glossary

- **Store**: Customer-facing interface for browsing and purchasing devices
- **Admin**: Owner interface for managing products and orders
- **Product**: A refurbished device with attributes: name, category, grade, battery, price, stock, description, photo
- **Order**: A purchase record with customer details, line items, shipping fee, total, and status
- **Condition_Grade**: Device condition classification (A, B, C, Parts)
- **Battery_Health**: Integer percentage (0-100) indicating battery capacity
- **Cart**: Temporary collection of products a customer intends to purchase
- **Stock**: Available quantity of a product
- **Backend_API**: FastAPI service providing JSON endpoints
- **Frontend**: React/Vite application consuming Backend_API
- **Database**: SQLite database accessed via SQLAlchemy Core

---

## Requirements

### Requirement 1: Display Product Catalog

**User Story:** As a customer, I want to browse all available devices, so that I can see what's for sale.

#### Acceptance Criteria

1. WHEN the home page loads, THE Store SHALL display all products in a grid layout
2. FOR EACH product, THE Store SHALL display photo, name, price, condition grade badge, and battery percentage as a number
3. WHEN a product's stock is zero, THE Store SHALL display "Sold out" text
4. THE Frontend SHALL retrieve product data from the Backend_API

### Requirement 2: Search and Filter Products

**User Story:** As a customer, I want to search and filter products, so that I can find devices that match my needs.

#### Acceptance Criteria

1. WHEN a customer enters text in the search box, THE Store SHALL filter products by name (case-insensitive)
2. WHEN a customer selects a category filter, THE Store SHALL display only products in that category
3. WHEN a customer selects a grade filter, THE Store SHALL display only products with that grade
4. THE Store SHALL apply multiple filters simultaneously

### Requirement 3: View Product Details

**User Story:** As a customer, I want to see detailed information about a device, so that I can make an informed purchase decision.

#### Acceptance Criteria

1. WHEN a customer clicks a product, THE Store SHALL display the product detail page
2. THE Store SHALL display photo, description, price, condition grade with meaning, battery bar, and stock quantity
3. THE Store SHALL display a quantity picker and "Add to Cart" button
4. WHEN stock is zero, THE Store SHALL disable the "Add to Cart" button

### Requirement 4: Manage Shopping Cart

**User Story:** As a customer, I want to add products to a cart and adjust quantities, so that I can purchase multiple items.

#### Acceptance Criteria

1. WHEN a customer adds a product, THE Store SHALL add it to the cart with the selected quantity
2. THE Store SHALL display the total number of items in the cart header (counting every unit)
3. WHEN a customer views the cart, THE Store SHALL display all cart lines with product, quantity, and line total
4. WHEN a customer changes a quantity, THE Store SHALL update the line total immediately
5. WHEN a customer removes a line, THE Store SHALL remove it from the cart
6. THE Store SHALL calculate and display subtotal, shipping fee, and total

### Requirement 5: Calculate Shipping Fee

**User Story:** As a customer, I want to see the shipping cost, so that I know the total amount I'll pay.

#### Acceptance Criteria

1. WHEN the subtotal is less than 500.000 ₫, THE Backend_API SHALL return a shipping fee of 30.000 ₫
2. WHEN the subtotal is 500.000 ₫ or more, THE Backend_API SHALL return a shipping fee of 0 ₫
3. THE Backend_API SHALL calculate total as subtotal plus shipping fee

### Requirement 6: Validate Stock Availability

**User Story:** As a shop owner, I want to prevent overselling, so that customers cannot buy more than what's in stock.

#### Acceptance Criteria

1. WHEN a customer adds a product to cart, THE Backend_API SHALL verify the requested quantity does not exceed stock
2. WHEN a product's stock is zero, THE Store SHALL prevent adding it to cart
3. IF the requested quantity exceeds stock, THEN THE Backend_API SHALL return an error
4. WHEN an order is placed, THE Backend_API SHALL reduce stock by the ordered quantity

### Requirement 7: Place Order with Validation

**User Story:** As a customer, I want to complete my purchase, so that I can receive my order.

#### Acceptance Criteria

1. WHEN checkout loads, THE Store SHALL display form fields for name, phone, email, and address
2. IF any required field is empty, THEN THE Store SHALL display an error and prevent order submission
3. WHEN all fields are valid, THE Backend_API SHALL create an order with status "New"
4. WHEN an order is created, THE Backend_API SHALL generate a unique order code
5. WHEN an order is created, THE Store SHALL display a confirmation page with order code and total

### Requirement 8: Manage Products in Admin

**User Story:** As a shop owner, I want to add and edit products, so that I can maintain the product catalog.

#### Acceptance Criteria

1. WHEN admin products page loads, THE Admin SHALL display a table of all products with grade and battery
2. WHEN the owner clicks "Add Product", THE Admin SHALL display a form with fields for name, category, grade, battery, price, stock, description, and photo
3. WHEN the owner submits a valid product, THE Backend_API SHALL create the product in the Database
4. WHEN the owner edits a product, THE Backend_API SHALL update the product in the Database
5. WHERE a product is an accessory, THE Admin SHALL allow null battery value
6. WHEN a product is created or updated, THE Store SHALL reflect changes immediately

### Requirement 9: View Orders in Admin

**User Story:** As a shop owner, I want to see all orders, so that I can track sales and fulfillment.

#### Acceptance Criteria

1. WHEN admin orders page loads, THE Admin SHALL display a table of all orders
2. THE Admin SHALL sort orders by created date, newest first
3. FOR EACH order, THE Admin SHALL display order code, customer name, total, and status

### Requirement 10: Load Sample Data on First Run

**User Story:** As a shop owner, I want the system to initialize with sample data, so that I can start using it immediately.

#### Acceptance Criteria

1. WHEN the Database is empty, THE Backend_API SHALL load products from `seed/seed-products.json`
2. THE Backend_API SHALL preserve product id, name, category, grade, battery, price, and stock from seed data
3. THE Backend_API SHALL serve product images from `seed/images/` directory

### Requirement 11: Reset to Sample Data

**User Story:** As a developer, I want to reset the database, so that I can test with clean data.

#### Acceptance Criteria

1. WHEN `npm run seed` executes, THE Backend_API SHALL delete all orders
2. WHEN `npm run seed` executes, THE Backend_API SHALL restore products to seed data values

### Requirement 12: Display Condition Grades

**User Story:** As a customer, I want to understand device condition grades, so that I know what to expect.

#### Acceptance Criteria

1. THE Store SHALL display grade "A" with meaning "Like new"
2. THE Store SHALL display grade "B" with meaning "Light wear"
3. THE Store SHALL display grade "C" with meaning "Visible wear"
4. THE Store SHALL display grade "Parts" with meaning "For parts"
5. THE Store SHALL use distinct badge colors for each grade

### Requirement 13: Format Currency Display

**User Story:** As a customer, I want to see prices in Vietnamese dong, so that I understand the cost.

#### Acceptance Criteria

1. THE Frontend SHALL format all monetary values as "XXX.XXX ₫" (e.g., "190.000 ₫")
2. THE Backend_API SHALL store all monetary values as integers representing VND

### Requirement 14: Persist Data Across Restarts

**User Story:** As a shop owner, I want data to survive server restarts, so that I don't lose information.

#### Acceptance Criteria

1. WHEN the Backend_API restarts, THE Database SHALL retain all products
2. WHEN the Backend_API restarts, THE Database SHALL retain all orders
3. THE Backend_API SHALL use a persistent SQLite database file

### Requirement 15: Run Commands Successfully

**User Story:** As a developer, I want standardized commands, so that I can run the application consistently.

#### Acceptance Criteria

1. WHEN `npm install` executes, THE System SHALL install frontend and backend dependencies
2. WHEN `npm run dev` executes, THE System SHALL start both Backend_API and Frontend concurrently
3. WHEN `npm test` executes, THE System SHALL run all tests and return exit code 0 if all pass

### Requirement 16: Test Shipping and Stock Logic

**User Story:** As a developer, I want automated tests for critical business rules, so that I can verify correctness.

#### Acceptance Criteria

1. THE Backend_API SHALL include pytest tests for shipping fee calculation
2. THE Backend_API SHALL include pytest tests for stock validation logic
3. WHEN `npm test` executes, THE System SHALL run frontend unit tests with Vitest
4. WHEN `npm test` executes, THE System SHALL run backend unit tests with pytest
5. WHEN `npm test` executes, THE System SHALL run end-to-end tests with Playwright

---

## Out of Scope

The following are explicitly excluded from this implementation:

- User authentication and sign-in
- Online payment processing
- Discount codes and promotions
- Serial number tracking per device
- Image upload functionality
- Email notifications
- Dark mode theme
- Mobile responsive layout
- Production deployment configuration
- Order tracking by customers
- Order status changes in admin
- Product deletion in admin
- Cart persistence across browser refresh
- Phone and email validation at checkout
