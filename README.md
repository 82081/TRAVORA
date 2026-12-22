# TRAVORA - Travel Agency Management Platform

TRAVORA is a MERN-stack travel agency management and booking application. It allows customers to explore travel destinations and packages and provides administrative functionality for managing travel information and bookings.

## 1. Project Description

The project demonstrates a full-stack travel application with a React frontend, Express and Node.js backend, and MongoDB database.

## 2. Features and Functionality

### Customer
- Customer registration and login.
- JWT-based authentication.
- Browse travel destinations.
- Explore travel packages.
- Customer booking-related functionality.

### Administrator
- Admin authentication and role-based access.
- Admin dashboard.
- Manage destinations and travel packages.
- View customer information.
- View bookings and update booking statuses.

### Backend
- REST API endpoints.
- MongoDB integration using Mongoose.
- Password hashing using bcryptjs.
- Authentication and authorization middleware.
- Input validation and error handling.

## 3. Technologies Used

- MongoDB
- Express.js
- React.js
- Node.js
- Mongoose
- JSON Web Tokens (JWT)
- bcryptjs
- Axios
- Vite

## 4. Application Architecture

```text
TRAVORA/
├── frontend/
│   └── src/
│       ├── components/
│       ├── pages/
│       └── services/
└── backend/
    ├── config/
    ├── controllers/
    ├── middleware/
    ├── models/
    ├── routes/
    ├── scripts/
    └── server.js
```

The React frontend communicates with the Express backend through REST APIs. The backend handles application logic, authentication and database operations using Mongoose and MongoDB.

## 5. Prerequisites and Installation

Prerequisites:
- Node.js and npm
- MongoDB connection
- Git

Clone the repository:

```powershell
git clone https://github.com/82081/TRAVORA.git
Set-Location TRAVORA
```

Install backend dependencies:

```powershell
Set-Location .\backend
npm install
```

Create `backend/.env` with your own local configuration:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_own_secret
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

Do not commit environment files or real credentials.

## 6. Running the Application

Start the backend in one terminal:

```powershell
Set-Location "$HOME\OneDrive\Desktop\TRAVORA\backend"
npm run dev
```

Install and start the frontend in another terminal:

```powershell
Set-Location "$HOME\OneDrive\Desktop\TRAVORA\frontend"
npm install
npm run dev
```

If required, configure `frontend/.env.local`:

```env
VITE_API_URL=http://localhost:5000/api
```

Open the local URL printed by Vite.

## 7. Screenshots and Demonstration

Live application links (previously documented; availability should be checked before submission):

- Frontend: https://travora-frontend.vercel.app
- Backend: https://travora-gmsc.onrender.com

Add genuine screenshots of the customer interface, booking workflow and admin dashboard before submission. Do not use placeholder screenshots as evidence.

## 8. AI Development Experience - Code0

The Code0 VS Code extension was used as an AI-assisted development tool during the project. Its use and independent verification are documented in [CODE0_USAGE.md](CODE0_USAGE.md).

## 9. Specific Code0 Development Activities

The documented activities include:
1. Reviewing the existing application architecture.
2. Planning backend testing scenarios.
3. Attempting backend test dependency setup.
4. Troubleshooting the Code0 development environment.
5. Reviewing documentation and verifying the frontend build.

See [CODE0_USAGE.md](CODE0_USAGE.md) for details and limitations.

## Testing

See [TESTING.md](TESTING.md) for recorded build and API checks, pending workflows and testing limitations.

## Security

- Passwords are hashed before storage.
- Authentication uses JWT.
- Administrative routes use authorization controls.
- Configuration secrets belong in environment variables.
- Never commit `.env` files, tokens or database credentials.

## Author

Rohit Khillari

Software Developer Intern Assessment Project
