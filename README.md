# Blood Bond

Blood Bond is a modern blood-donation management platform. It helps people find active donors, lets donors manage their availability and donation appointments, and gives administrators one place to review community operations.

## Technology

- **Client:** React, Vite, modern CSS
- **Server:** Node.js and Express
- **Database:** MySQL / MariaDB
- **Security:** bcrypt password hashing, HTTP-only session cookies, role-based authorization, Helmet, rate limiting, and request validation

There is no PHP runtime in this project.

## Roles

| Role | Access |
| --- | --- |
| Visitor / recipient | Browse availability and search active donors by blood group and location. |
| Donor | Create an account, maintain a donor profile, manage availability, and request appointments. |
| Admin | Review appointment requests, manage inventory, and view the donor directory. |

## Local setup

1. Install Node.js 20 or later and MySQL 8 / MariaDB 10.6 or later.
2. Create a database named `blood_bond`.
3. Import `database/schema.sql` into that database.
4. Copy `server/.env.example` to `server/.env` and enter your database details plus a long random `JWT_SECRET`.
5. Run:

   ```bash
   npm install
   npm run dev
   ```

6. Open `http://localhost:5173`.

The React client runs on port 5173 and the Express API on port 4000 during development.

## Production deployment: Railway

The old InfinityFree PHP hosting account cannot run Node.js/Express. Railway is the recommended deployment path because it can host both the Express application and MySQL database inside one project.

1. Create a Railway project and choose **Deploy from GitHub Repo**.
2. Select this repository and the `main` branch.
3. Under the service settings, use:
   - Build command: `npm run build`
   - Start command: `npm start`
   - Healthcheck path: `/api/health`
4. Add a **MySQL** database service in the same Railway project.
5. Add these environment variables to the application service. Use Railway reference variables from the MySQL service for the database values:

   ```text
   NODE_ENV=production
   DATABASE_HOST=${{MySQL.MYSQLHOST}}
   DATABASE_PORT=${{MySQL.MYSQLPORT}}
   DATABASE_NAME=${{MySQL.MYSQLDATABASE}}
   DATABASE_USER=${{MySQL.MYSQLUSER}}
   DATABASE_PASSWORD=${{MySQL.MYSQLPASSWORD}}
   JWT_SECRET=use-a-long-random-secret
   COOKIE_SECURE=true
   ```

6. Generate a public domain for the application service and set `CLIENT_URL` to that exact HTTPS URL.
7. Deploy. The server automatically initializes the schema on first start.

Every future push to `main` can automatically redeploy the Railway service once it is connected to GitHub.

## Security note

This is a portfolio/demo project. Do not use it with real donor or patient data until consent, privacy policy, auditing, secure operational processes, and clinical approval are in place. Never commit `.env` files or live database credentials.
