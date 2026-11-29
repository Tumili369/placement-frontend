# PLACEMENT OS: Production Cloud Deployment Guide

This guide details how to deploy **Placement OS** live to the web using:
- **Backend API**: [Render](https://render.com) (Free Node.js Web Service)
- **Frontend App**: [Vercel](https://vercel.com) (Free React/Vite Static Hosting)
- **Database**: [Neon](https://neon.tech) (Serverless PostgreSQL - already configured!)

---

## PART 1: Deploy Backend to Render

1. Go to **[dashboard.render.com](https://dashboard.render.com)** and sign in with GitHub.
2. Click **New +** &rarr; Select **Web Service**.
3. Choose **Build and deploy from a Git repository**.
4. Select your repository: `Tumili369/placement-frontend`.
5. Configure the service settings:
   - **Name**: `placement-os-api` (or any name you prefer)
   - **Region**: Choose the region closest to your Neon database (e.g., Singapore, Oregon, Frankfurt)
   - **Branch**: `main`
   - **Root Directory**: `server`
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Instance Type**: `Free`
6. Scroll down to **Environment Variables** and add the following keys:
   | Key | Value |
   |---|---|
   | `NODE_ENV` | `production` |
   | `PORT` | `10000` |
   | `DATABASE_URL` | *(Your Neon database connection string from `server/.env`)* |
   | `JWT_SECRET` | *(Any secure random string, e.g. `placement_os_super_jwt_secret_2026_prod`)* |
   | `CLIENT_URL` | `https://your-app-name.vercel.app` *(Leave as `*` or update after deploying Vercel in Part 2)* |
7. Click **Create Web Service**.
8. Once deployed, Render will provide your public backend URL, for example:
   `https://placement-os-api.onrender.com`
9. Test it by opening `https://placement-os-api.onrender.com/api/v1/health` in your browser. It should return `{"status":"online","database":"connected"}`.

---

## PART 2: Deploy Frontend to Vercel

1. Go to **[vercel.com](https://vercel.com)** and sign in with GitHub.
2. Click **Add New...** &rarr; Select **Project**.
3. Import your repository: `Tumili369/placement-frontend`.
4. Configure the project:
   - **Framework Preset**: `Vite`
   - **Root Directory**: Click *Edit* and select **`client`**.
5. Expand the **Environment Variables** section and add:
   | Key | Value |
   |---|---|
   | `VITE_API_BASE_URL` | `https://placement-os-api.onrender.com/api/v1` *(Replace with your real Render URL from Part 1)* |
6. Click **Deploy**.
7. Vercel will build the frontend in ~30 seconds and provide your live production URL, for example:
   `https://placement-os.vercel.app`

---

## PART 3: Final CORS & Cookie Handshake

1. Go back to your **Render Web Service** dashboard &rarr; **Environment**.
2. Update the `CLIENT_URL` variable with your actual Vercel domain:
   `CLIENT_URL` = `https://placement-os.vercel.app`
3. Click **Save Changes** (Render will automatically re-deploy in seconds).
4. Open your live Vercel URL in your browser:
   - Sign in with your account (`tumilimohan@gmail.com`).
   - Your full command center is now live, private, and accessible from anywhere (desktop or mobile)!
