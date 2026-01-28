# Setup Guide

## Prerequisites

- Node.js 18+
- npm or pnpm
- Git

## Initial Setup

### 1. Clone and Install

```bash
git clone <repo-url>
cd rsvp-planner
npm install
```

### 2. Convex Setup

```bash
npx convex dev
```

This will:
- Create a Convex project (or use existing)
- Provision a dev deployment
- Generate `.env.local` with `VITE_CONVEX_URL`

### 3. Environment Variables

Set required secrets:

```bash
npx convex env set BETTER_AUTH_SECRET=$(openssl rand -base64 32)
npx convex env set SITE_URL http://localhost:5173
```

Copy local env file:

```bash
cp .env.local .env
```

### 4. Start Development

```bash
npm run dev
```

Visit http://localhost:5173

## Deployment

### Deploy Convex

```bash
npx convex deploy
```

### Build Frontend

```bash
npm run build
```

Deploy `dist/` to Netlify, Vercel, or similar.

## Environment Variables Reference

| Variable | Description | Required |
|----------|-------------|----------|
| `VITE_CONVEX_URL` | Convex deployment URL | Yes (auto-generated) |
| `BETTER_AUTH_SECRET` | JWT signing secret | Yes (Convex dashboard) |
| `SITE_URL` | App URL for auth callbacks | Yes (Convex dashboard) |
