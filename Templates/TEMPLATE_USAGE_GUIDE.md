# Template Usage Guide

This guide explains how to use the generic route and service templates to quickly create new modules with full CRUD operations.

## Quick Start

### 1. Copy Template Files

```bash
# Copy route template
cp Templates/route-template.js Routes/[module_folder]/[your_entity].js

# Copy service template  
cp Templates/service-template.js Services/[module_folder]/[your_entity].js
```

### 2. Update Route File

**File: `Routes/masters/product.js`**

```javascript
const express = require('express');
const router = express.Router();
const productService = require('../../Services/masters/product'); // ✅ Updated path

router
    .post('/get', productService.get)
    .post('/create', productService.validate(), productService.create)
    .put('/update', productService.validate(), productService.update)
    .delete('/delete', productService.delete)
    .post('/getById', productService.getById)
    .put('/toggleStatus', productService.toggleStatus);

module.exports = router;
```

### 3. Update Service File

**File: `Services/masters/product.js`**

Update these key sections:

#### A. Table Configuration
```javascript
// TABLE CONFIGURATION - UPDATE THESE VALUES
var tableName = "product_master";                   // ✅ Your table name
var viewTableName = "view_product_master";          // ✅ Your view name
var primaryKey = "ID";                              // ✅ Primary key field
var statusField = "STATUS";                        // ✅ Status field name
```

#### B. Request Data Mapping
```javascript
function reqData(req) {
    var data = {
        // ✅ Update these fields according to your table structure
        PRODUCT_NAME: req.body.PRODUCT_NAME,
        PRODUCT_CODE: req.body.PRODUCT_CODE,
        DESCRIPTION: req.body.DESCRIPTION,
        PRICE: req.body.PRICE,
        CATEGORY_ID: req.body.CATEGORY_ID,
        STATUS: req.body.STATUS ? '1' : '0',
        CLIENT_ID: req.body.CLIENT_ID,
    }
    return data;
}
```

#### C. Validation Rules
```javascript
exports.validate = function () {
    return [
        // ✅ Update validation rules for your fields
        body('PRODUCT_NAME', 'Product name is required').exists().notEmpty(),
        body('PRODUCT_CODE', 'Product code is required').exists().notEmpty(),
        body('PRICE', 'Price must be a number').isNumeric(),
        body('CATEGORY_ID', 'Category ID is required').exists().notEmpty(),
        body('CLIENT_ID', 'Client ID is required').exists().notEmpty(),
        
        // Optional fields
        body('DESCRIPTION').optional(),
        body('STATUS').optional(),
        body('ID').optional(), // For update operations
    ]
}
```

### 4. Add Route to Global Router

**File: `Routes/global.js`**

```javascript
// Add your new route
.use("/api/product", require("./masters/product"))
```

## Complete Example: Creating a Product Module

### Step 1: Create Files
```bash
cp Templates/route-template.js Routes/masters/product.js
cp Templates/service-template.js Services/masters/product.js
```

### Step 2: Update Product Route
**`Routes/masters/product.js`**
```javascript
const express = require('express');
const router = express.Router();
const productService = require('../../Services/masters/product');

router
    .post('/get', productService.get)
    .post('/create', productService.validate(), productService.create)
    .put('/update', productService.validate(), productService.update)
    .delete('/delete', productService.delete)
    .post('/getById', productService.getById)
    .put('/toggleStatus', productService.toggleStatus);

module.exports = router;
```

### Step 3: Update Product Service
**`Services/masters/product.js`**
```javascript
// TABLE CONFIGURATION
var tableName = "product_master";
var viewTableName = "view_product_master";
var primaryKey = "ID";
var statusField = "STATUS";

// REQUEST DATA MAPPING
function reqData(req) {
    var data = {
        PRODUCT_NAME: req.body.PRODUCT_NAME,
        PRODUCT_CODE: req.body.PRODUCT_CODE,
        DESCRIPTION: req.body.DESCRIPTION,
        PRICE: req.body.PRICE,
        CATEGORY_ID: req.body.CATEGORY_ID,
        STATUS: req.body.STATUS ? '1' : '0',
        CLIENT_ID: req.body.CLIENT_ID,
    }
    return data;
}

// VALIDATION RULES
exports.validate = function () {
    return [
        body('PRODUCT_NAME', 'Product name is required').exists().notEmpty(),
        body('PRODUCT_CODE', 'Product code is required').exists().notEmpty(),
        body('PRICE', 'Price must be a number').isNumeric(),
        body('CATEGORY_ID', 'Category ID is required').exists().notEmpty(),
        body('CLIENT_ID', 'Client ID is required').exists().notEmpty(),
        body('DESCRIPTION').optional(),
        body('STATUS').optional(),
        body('ID').optional(),
    ]
}

// Rest of the template remains the same...
```

### Step 4: Add to Global Routes
**`Routes/global.js`**
```javascript
// Add this line with other route definitions
.use("/api/product", require("./masters/product"))
```

## Available API Endpoints

After setup, your module will have these endpoints:

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/product/get` | Get all products with pagination |
| POST | `/api/product/getById` | Get single product by ID |
| POST | `/api/product/create` | Create new product |
| PUT | `/api/product/update` | Update existing product |
| DELETE | `/api/product/delete` | Soft delete product |
| PUT | `/api/product/toggleStatus` | Activate/deactivate product |

## Request/Response Examples

### Get Products
```javascript
// Request
POST /api/product/get
{
    "pageIndex": 1,
    "pageSize": 10,
    "sortKey": "PRODUCT_NAME",
    "sortValue": "ASC",
    "filter": "AND STATUS = '1'"
}

// Response
{
    "code": 200,
    "message": "Records retrieved successfully",
    "count": 25,
    "data": [...]
}
```

### Create Product
```javascript
// Request
POST /api/product/create
{
    "PRODUCT_NAME": "Sample Product",
    "PRODUCT_CODE": "SP001",
    "DESCRIPTION": "Sample product description",
    "PRICE": 99.99,
    "CATEGORY_ID": 1,
    "STATUS": true,
    "CLIENT_ID": 1
}

// Response
{
    "code": 200,
    "message": "Record information saved successfully...",
    "insertId": 123
}
```

### Update Product
```javascript
// Request
PUT /api/product/update
{
    "ID": 123,
    "PRODUCT_NAME": "Updated Product Name",
    "PRICE": 149.99,
    "CLIENT_ID": 1
}

// Response
{
    "code": 200,
    "message": "Record information updated successfully..."
}
```

## Customization Options

### 1. Custom Business Logic
Add custom logic in service methods:
```javascript
exports.create = (req, res) => {
    // Add custom validation
    if (req.body.PRICE < 0) {
        return res.send({
            "code": 400,
            "message": "Price cannot be negative"
        });
    }
    
    // Continue with template logic...
}
```

### 2. Additional Endpoints
Add custom endpoints to your route file:
```javascript
router
    .post('/getByCategory', productService.getByCategory)
    .post('/updatePrice', productService.updatePrice);
```

### 3. Custom Validation
Add complex validation rules:
```javascript
body('PRICE').custom((value, { req }) => {
    if (value < 0) {
        throw new Error('Price must be positive');
    }
    return true;
}),
```

## Database Requirements

Ensure your database has:

1. **Main Table**: `[entity_name]_master`
   - Primary key (usually `ID`)
   - Status field (usually `STATUS`)
   - `CLIENT_ID` for multi-tenancy
   - `CREATED_MODIFIED_DATE` for tracking

2. **View**: `view_[entity_name]_master`
   - Should include all necessary fields
   - Can join with related tables

Example SQL:
```sql
CREATE TABLE product_master (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    PRODUCT_NAME VARCHAR(255) NOT NULL,
    PRODUCT_CODE VARCHAR(50) NOT NULL,
    DESCRIPTION TEXT,
    PRICE DECIMAL(10,2),
    CATEGORY_ID INT,
    STATUS ENUM('0','1') DEFAULT '1',
    CLIENT_ID INT NOT NULL,
    CREATED_MODIFIED_DATE TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE VIEW view_product_master AS
SELECT p.*, c.CATEGORY_NAME 
FROM product_master p 
LEFT JOIN category_master c ON p.CATEGORY_ID = c.ID;
```

## Tips for Success

1. **Always test** your endpoints after setup
2. **Update validation rules** to match your business requirements
3. **Customize error messages** for better user experience
4. **Add indexes** on frequently queried fields
5. **Use transactions** for complex operations
6. **Follow naming conventions** consistently

This template system ensures consistency across your application while providing flexibility for custom requirements.