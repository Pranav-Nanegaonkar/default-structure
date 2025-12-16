# Project Template - Company Standards

This is a default project template that follows the company's established coding standards and folder structure patterns.

## Project Structure

```
├── server.js                 # Main server file
├── package.json              # Dependencies and scripts
├── .env                      # Environment configuration
├── Routes/                   # API route definitions
│   ├── global.js            # Main routing file
│   ├── userAccess/          # User management routes
│   ├── masters/             # Master data routes
│   └── reports/             # Report generation routes
├── Services/                 # Business logic layer
│   ├── global.js            # Global services (auth, file upload)
│   ├── userAccess/          # User management services
│   ├── masters/             # Master data services
│   └── reports/             # Report services
├── utilities/               # Utility modules
│   ├── dbConfig.js          # Database configuration
│   ├── globalModule.js      # Common database functions
│   └── logger.js            # Logging utilities
└── uploads/                 # File upload directory
```

## Key Features

### 1. Authentication & Security
- JWT token-based authentication
- API key validation
- Helmet.js for security headers
- CORS enabled

### 2. Database Integration
- MySQL connection with pooling
- Transaction support
- Prepared statements for security
- Centralized database utilities

### 3. Validation & Error Handling
- Express-validator for input validation
- Consistent error response format
- Comprehensive logging system

### 4. File Upload Support
- Formidable for file handling
- Organized upload directories
- Static file serving

## Getting Started

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment**
   - Copy `.env` file and update with your configuration
   - Set database credentials
   - Configure API keys and secrets

3. **Database Setup**
   - Create your MySQL database
   - Set up required tables (user_master, role_master, etc.)
   - Create corresponding views (view_user_master, view_role_master, etc.)

4. **Start Development Server**
   ```bash
   npm run dev
   ```

5. **Start Production Server**
   ```bash
   npm start
   ```

## API Standards

### Request Headers
- `apikey`: API authentication key
- `token`: JWT token for authenticated routes
- `supportkey`: Support tracking key
- `deviceid`: Device identifier

### Response Format
```json
{
  "code": 200,
  "message": "Success message",
  "data": [...],
  "count": 10
}
```

### Standard Routes
- `POST /get` - Retrieve records with pagination
- `POST /create` - Create new record
- `PUT /update` - Update existing record

## Development Guidelines

### 1. Route Structure
- Keep routes minimal, delegate logic to services
- Use consistent naming conventions
- Group related routes in folders

### 2. Service Layer
- Implement business logic in service files
- Use validation middleware
- Follow consistent error handling patterns
- Use transactions for multi-table operations

### 3. Database Operations
- Use prepared statements
- Implement proper error handling
- Log database operations
- Use views for complex queries

### 4. File Organization
- Group by feature/module
- Separate concerns (routes, services, utilities)
- Use consistent naming conventions

## Environment Variables

Required environment variables in `.env`:

```
# Server
PORT=3000
HOST_NAME=localhost

# Database
MYSQL_HOST=localhost
MYSQL_USER=root
MYSQL_PASSWORD=your_password
MYSQL_DATABASE=your_database
MYSQL_PORT=3306

# Security
APIKEY=your_api_key
APPLICATION_KEY=your_app_key
SECRET=your_jwt_secret
SUPPORT_KEY=your_support_key

# External APIs
GM_API_KEY=your_gm_api_key
GM_API=http://your-api-endpoint/
EMAIL_SERVER_KEY=your_email_key
SMS_SERVER_KEY_OTP=your_sms_key
```

## Adding New Modules

1. Create route file in appropriate folder
2. Create corresponding service file
3. Add route to `Routes/global.js`
4. Follow existing patterns for validation and error handling

This template provides a solid foundation following company standards while remaining flexible for project-specific requirements.