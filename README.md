# Uber App API

A REST API for a ride-hailing app built with Node.js, Express and MongoDB.

## Features

- Register and log in as a passenger or a driver
- JWT authentication (tokens valid for 7 days)
- Password hashing with bcrypt and input validation with express-validator
- Create, accept, start, complete and cancel rides
- Ride history for passengers and drivers

## Tech Stack

Node.js, Express, MongoDB, Mongoose, JSON Web Token, bcrypt, express-validator, CORS, dotenv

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
```

### Run

```bash
node ./src/index.js
```

The server runs on `http://localhost:3000`.

## API Documentation

Full documentation with request and response examples is published on Postman:

**[View the API documentation](./Uber%20App%20API.postman_collection.json)**

To try the requests in Postman, create an environment with a `url` variable set to the server address (without a trailing slash).
## API Endpoints

### Auth

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/api/auth/register` | Create an account | Public |
| POST | `/api/auth/login` | Log in and get a token | Public |
| GET | `/api/auth/me` | Get the logged-in user ID | Logged in |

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

Protected endpoints need this header:

```
Authorization: Bearer <token>
```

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
└── index.js        # Entry point
```
