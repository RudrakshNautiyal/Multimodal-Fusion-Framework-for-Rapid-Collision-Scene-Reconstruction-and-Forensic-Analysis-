# CrashTwin3D workspace

A full-stack prototype for the Multimodal Fusion Framework for Rapid Collision Scene Reconstruction and Forensic Analysis.

## Run

Install the server dependencies:

```powershell
npm install
```

Copy `.env.example` to `.env` and set `MONGODB_URI` and `JWT_SECRET`. Then start the app:

```powershell
npm start
```

Visit <http://localhost:5173>.

## Deploy to Vercel

Deploy from the project root with the Vercel CLI:

```powershell
npx vercel --prod
```

In the Vercel project settings, add `MONGODB_URI`, `JWT_SECRET`, and `NODE_ENV=production` environment variables. The MongoDB Atlas network access list must allow Vercel connections.


MongoDB is required for account registration and login. Configure a local MongoDB instance or MongoDB Atlas before starting the server. Do not use the development JWT fallback in production.

## Prototype scope

This version is a demonstration-ready integration shell for the second evaluation. It uses realistic demo data and visual previews for:

- ESP32 / MPU6050 / GPS telemetry
- Evidence intake
- DUSt3R / MASt3R reconstruction status
- SAM 2 damage-region status
- Forensic measurement readiness
- Report generation workflow
- Dataset register

The canvas scene is a stylized placeholder for a future point-cloud/mesh viewer. It is intentionally labelled as a prototype so the evaluation presentation remains technically honest while the real inference services are developed.

## Authentication and theme

- Registration stores a bcrypt password hash in MongoDB.
- Login returns an HTTP-only JWT cookie.
- `/api/auth/me` restores a valid session.
- Sign out clears the session cookie.
- The dark/light theme is saved in browser local storage.
