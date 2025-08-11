# SnapLayer Backend

A Node.js/Express backend with MongoDB for the SnapLayer image editor application.

## Features

- User authentication with JWT tokens
- Canvas saving and loading
- Image file uploads
- MongoDB database integration
- RESTful API endpoints

## Quick Start

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Start the Server

**Development mode (with auto-restart):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

### 3. Verify Server is Running

Once started, you should see:
```
🚀 Server running on port 5000
📡 Health check available at: http://localhost:5000/api/health
🔗 API endpoints available at: http://localhost:5000/api/
✅ Connected to MongoDB successfully
```

### 4. Test the Connection

Open your browser and visit:
- `http://localhost:5000/api/health` - Health check
- `http://localhost:5000/api/test` - Test endpoint

## Troubleshooting

### Network Error Issues

If you're getting "Network error" when trying to login/signup:

1. **Check if server is running:**
   ```bash
   # In the backend directory
   npm run dev
   ```

2. **Verify the server is listening on port 5000:**
   - Open `http://localhost:5000/api/health` in your browser
   - You should see: `{"message":"SnapLayer Backend is running!","timestamp":"...","status":"healthy"}`

3. **Check MongoDB connection:**
   - Make sure your MongoDB connection string in `config.env` is correct
   - The server should show "✅ Connected to MongoDB successfully" when starting

4. **Check for port conflicts:**
   - If port 5000 is already in use, change it in `config.env`:
     ```
     PORT=5001
     ```
   - Then update the frontend API calls to use the new port

### Common Issues

**Port already in use:**
```bash
# Kill process using port 5000 (Windows)
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Kill process using port 5000 (Mac/Linux)
lsof -ti:5000 | xargs kill -9
```

**MongoDB connection failed:**
- Check your internet connection
- Verify the MongoDB connection string in `config.env`
- Make sure the MongoDB cluster is running

**Dependencies not installed:**
```bash
# Remove node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile (protected)

### Canvas Management

- `POST /api/canvas/save` - Save canvas (protected)
- `GET /api/canvas/all` - Get all user canvases (protected)
- `GET /api/canvas/:id` - Get specific canvas (protected)
- `PUT /api/canvas/:id` - Update canvas (protected)
- `DELETE /api/canvas/:id` - Delete canvas (protected)
- `POST /api/canvas/upload` - Upload image file (protected)

### Health Check

- `GET /api/health` - Server health check
- `GET /api/test` - Test endpoint

## Environment Variables

Create a `config.env` file in the backend directory:

```
PORT=5000
MONGODB_URI=your-mongodb-connection-string
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NODE_ENV=development
```

## Authentication

Protected routes require a JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

## File Uploads

Image files are stored in the `uploads/` directory and served statically at `/uploads/`. 