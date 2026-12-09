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

## Production deployment

The old InfinityFree PHP hosting account cannot run Node.js/Express. Deploy this version to a Node-compatible service such as Render, Railway, Fly.io, or a VPS, then configure the service environment variables from `server/.env.example`.

Build the client before production deployment:

```bash
npm run build
```

For a single-service deployment, configure Express or the host to serve `client/dist`; otherwise deploy the React client and Express API separately and set `VITE_API_URL` and `CLIENT_URL` to the live URLs.

## Security note

This is a portfolio/demo project. Do not use it with real donor or patient data until consent, privacy policy, auditing, secure operational processes, and clinical approval are in place. Never commit `.env` files or live database credentials.
