# Tuk-Tuk Tracking API

A secure RESTful API for tuk-tuk tracking and movement logging, developed for the **NB6007CEM - Web API Development** coursework. The system supports vehicle registration, location updates, latest known location retrieval, movement history tracking, province and district filtering, user authentication, role-based access control, and live API documentation.

## Student Details

- **Name:** Mr. Kusalya Wijesekara
- **Index / Registration No.:** `COBSCCOMP241P-0023`
- **Module:** NB6007CEM - Web API Development
- **Coursework Type:** Individual RESTful API Project

## Project Overview

This project was designed for a Sri Lanka Police tuk-tuk tracking scenario. The API allows authorized users to:

- register and manage tuk-tuks
- submit vehicle location updates
- retrieve the latest known location of a vehicle
- retrieve historical movement logs for a vehicle
- filter movement data by province and district
- filter vehicles by region, station, active status, and registration number
- identify vehicles available in an area within a date range
- access the API securely using JWT authentication and role-based permissions

## Features

### Authentication and Security
- User login with JWT token generation
- Password hashing using bcrypt
- Role-based access control
- Protected routes for authorized users only

### Vehicle Management
- Create a vehicle record
- Get all vehicles
- Filter vehicles by province, district, police station, active status, and registration number
- Search a vehicle using its registration number

### Location Tracking
- Submit new location updates
- Get the latest known location of a vehicle
- Get movement history of a vehicle by date range
- Filter logs by province and district
- Get vehicles available in a selected area with optional date filters

### Documentation
- Swagger UI for API documentation and testing

## User Roles

### ADMIN
- Create vehicles
- Access protected vehicle and location endpoints
- Manage operational records

### POLICE
- View vehicle details
- Retrieve latest locations
- Retrieve vehicle history
- Filter by province and district
- Check available vehicles in an area

### TRACKER
- Submit location updates only

## Technologies Used

- **Node.js**
- **Express.js**
- **MongoDB Atlas**
- **Mongoose**
- **JWT (jsonwebtoken)**
- **bcryptjs**
- **Swagger UI / swagger-jsdoc**
- **Render**
- **Postman**

## Project Structure

```text
src/
  config/
  middleware/
  models/
  routes/
  data/
  scripts/
server.js
package.json
```

## Main API Endpoints

### Health Check
- `GET /`

### Authentication
- `POST /api/auth/register`
- `POST /api/auth/login`

### Vehicles
- `POST /api/vehicles`
- `GET /api/vehicles`
- `GET /api/vehicles/search?registrationNumber=...`
- `GET /api/vehicles/available?...`

### Locations
- `POST /api/locations`
- `GET /api/locations/vehicle/:vehicleId/latest`
- `GET /api/locations/vehicle/:vehicleId/history`
- `GET /api/locations/province/:province`
- `GET /api/locations/district/:district`

### Documentation
- `GET /api-docs`

## Example Query Support

### Vehicle filtering
- `GET /api/vehicles?province=Western`
- `GET /api/vehicles?district=Colombo`
- `GET /api/vehicles?province=Western&district=Colombo`
- `GET /api/vehicles?policeStation=Pettah Police Station`
- `GET /api/vehicles?province=Western&district=Colombo&isActive=true`

### Search by registration number
- `GET /api/vehicles/search?registrationNumber=WP-TUK-0001`

### Vehicles available in an area
- `GET /api/vehicles/available?province=Western&district=Colombo`
- `GET /api/vehicles/available?province=Western&district=Colombo&from=2026-04-01&to=2026-04-02`

## Live Links

- **Deployed API:** `https://tuk-tuk-tracking-6tqb.onrender.com`
- **Swagger Documentation:** `https://tuk-tuk-tracking-6tqb.onrender.com/api-docs`
- **GitHub Repository:** `[Add your GitHub repository link here]`

## Setup Instructions

### 1. Clone the repository
```bash
git clone <your-github-repo-url>
cd tuk-tuk-tracking-api
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
Create a `.env` file in the project root and add:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
BASE_URL=http://localhost:5000
```

### 4. Run the project locally
```bash
npm run dev
```

### 5. Open in browser
- API: `http://localhost:5000`
- Swagger: `http://localhost:5000/api-docs`

## Seed Data

The project uses generated simulation data to meet coursework requirements.

### Vehicle seed
```bash
npm run seed:vehicles
```

### Location log seed
```bash
npm run seed:locations
```

The seeded dataset includes:
- all 9 provinces
- all 25 districts
- at least 20 police stations
- at least 200 registered tuk-tuks
- one week of location history

## Notes

- The API is designed as a backend-only system.
- The latest known location is based on the newest recorded location log.
- Historical tracking is based on timestamped entries stored in the `LocationLog` collection.
- Authentication is required for protected routes.

## Author

**Mr. Kusalya Wijesekara**  
Index / Registration No.: `COBSCCOMP241P-0023`
