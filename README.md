Unfazed – Therapist Management SaaS Backend

Project Overview

Unfazed is a backend system for a therapist management platform. It helps therapists manage clients, appointments, clinical notes, payments, subscriptions, notifications and communication.

Technologies Used

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- Razorpay Payment Gateway
- Socket.io
- PDFKit

Main Features

- User and therapist authentication
- JWT-based authorization
- Client and therapist management
- Appointment scheduling and cancellation
- Therapist availability management
- Clinical notes with private and shared access
- Real-time chat
- Notifications
- Subscription plans and feature access control
- Dashboard analytics
- Payment integration structure
- PDF invoice generation

Project Structure

unfazed-backend/
├── app.js
├── server.js
├── package.json
├── .env.example
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── sockets/
│   └── utils/
└── test.http

Installation and Setup

1. Clone the repository:

git clone https://github.com/ssandhyaranimalik63-arch/unfazed-backend.git

2. Open the project folder:

cd unfazed-backend

3. Install dependencies:

npm install

4. Create a ".env" file using ".env.example" and configure your environment variables.

5. Start the development server:

npm run dev

The backend runs on port 5000 by default.

API Base URL

http://localhost:5000/api

Environment Variables

- PORT
- MONGODB_URI
- JWT_SECRET
- RAZORPAY_KEY_ID
- RAZORPAY_KEY_SECRET
- RAZORPAY_WEBHOOK_SECRET

Developer

Sandhyarani Malik

Project

Unfazed – Therapist Management SaaS Backend