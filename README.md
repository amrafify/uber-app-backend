# Uber App API

A REST API for a ride-hailing app built with Node.js, Express and MongoDB.

## Features

- Register and log in as a passenger or a driver
- JWT access and refresh tokens stored in httpOnly cookies, with logout
- Password hashing with bcrypt and input validation with express-validator
- Create, accept, start, complete and cancel rides
- Ride history for passengers and drivers

## Tech Stack

Node.js, Express, MongoDB, Mongoose, JSON Web Token, cookie-parser, bcrypt, express-validator, CORS, dotenv

## Getting Started

### Prerequisites

- Node.js
- A MongoDB database (local or MongoDB Atlas)

### Installation

```bash
git clone https://github.com/amrafify/uber-app-backend.git
cd uber-app-backend
npm install
```

### Environment Variables

Create a `.env` file in the project root:

```env
PORT=3000
MONGODB_URL=your_mongodb_connection_string
JWTKEY=your_long_random_secret
JWT_REFRESH_KEY=another_long_random_secret
CLIENT_URL=http://localhost:5173
```

`CLIENT_URL` is the frontend address. It is only needed when a browser app calls the API from another origin.

### Run

```bash
node index.js
```

The server runs on `http://localhost:3000`.

## API Documentation

**[View the API documentation](./Uber%20App%20API.postman_collection.json)**

### Using the Postman collection

1. Download [the Postman collection](./Uber%20App%20API.postman_collection.json): open the file on GitHub and click **Download raw file**.
2. In Postman, click **Import** and select the downloaded file.
3. Create an environment, add a variable named `url` with the server address (no trailing slash), for example `https://your-project.vercel.app`, then save it.
4. Select that environment from the menu at the top right.
5. Run the requests in this order:
   1. Register Passenger, Register Driver
   2. Login Passenger, then Create Ride
   3. Login Driver, then Accept Ride, Start Ride, Complete Ride

Cookies and the ride ID are saved automatically. Only one user is logged in at a time, so log in again to switch between passenger and driver. If an account already exists, skip its register request.

## API Endpoints

### Auth

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/api/auth/register` | Create an account | Public |
| POST | `/api/auth/login` | Log in and get a token | Public |
| GET | `/api/auth/me` | Get the logged-in user ID | Logged in |
| POST | `/api/auth/refresh` | Get new tokens | Refresh cookie |
| POST | `/api/auth/logout` | Log out | Public |

### Rides

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/api/ride/create` | Request a ride | Logged in |
| GET | `/api/ride` | List your rides | Logged in |
| GET | `/api/ride/:id` | Get one ride | Ride passenger or driver |
| PUT | `/api/ride/:id/accept` | Accept a ride | Available driver |
| PUT | `/api/ride/:id/start` | Start a ride | Assigned driver |
| PUT | `/api/ride/:id/complete` | Complete a ride | Assigned driver |
| PUT | `/api/ride/:id/cancel` | Cancel a ride | Ride passenger or driver |

## Authentication

Login sets two httpOnly cookies:

| Cookie | Lifetime | Sent to |
|---|---|---|
| `accessToken` | 15 minutes | All endpoints |
| `refreshToken` | 7 days | `/api/auth` only |

When a request returns `401`, call `POST /api/auth/refresh` and try again. Browser clients must send `credentials: "include"` (or `withCredentials: true` in axios).

## Request Examples

**Register**

```json
{
  "name": "Amr User",
  "email": "user@example.com",
  "password": "Passw0rd@123",
  "role": "user"
}
```

`role` is `user` (default) or `driver`. The password needs at least 8 characters with an uppercase letter, a lowercase letter, a number and one of `@$!%*?&#^_-`.

**Login**

```json
{ "email": "user@example.com", "password": "Passw0rd@123" }
```

**Create a ride**

```json
{ "pickuplocation": "Nasr City", "dropofflocation": "Maadi" }
```

**Complete a ride**

```json
{ "fare": 85 }
```

## Ride Status

```
requested -> accepted -> started -> completed
requested / accepted -> cancelled
```

## Project Structure

```
├── config/         # Database connection
├── controllers/    # Request handlers
├── middleware/     # JWT authentication
├── models/         # User, Driver and Ride schemas
├── routes/         # Auth and ride routes
├── utils/          # Token and cookie helpers
└── index.js        # Entry point
```
