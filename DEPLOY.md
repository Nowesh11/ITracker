# InternTrack — Vercel Deployment Guide

## 1. Push to GitHub

```bash
cd interntrack-vercel
git init
git add .
git commit -m "Initial commit — InternTrack UM FSKTM"
git remote add origin https://github.com/YOUR_USERNAME/interntrack.git
git push -u origin main
```

## 2. Deploy to Vercel

1. Go to https://vercel.com → New Project → Import your GitHub repo
2. Framework: **Next.js** (auto-detected)
3. Add these **Environment Variables** in Vercel:

| Key | Value |
|-----|-------|
| `MONGODB_URI` | `mongodb+srv://USER:PASS@cluster.mongodb.net/interntrack?retryWrites=true&w=majority` |
| `JWT_SECRET` | Any long random string (32+ chars) |

4. Click **Deploy** — done!

## 3. Custom Domain

In Vercel dashboard → Your project → Settings → Domains → Add your domain.

## 4. MongoDB Atlas (Free Tier)

1. Go to https://cloud.mongodb.com
2. Create free M0 cluster
3. Create database user (username + password)
4. Allow connections from anywhere (0.0.0.0/0) in Network Access
5. Get connection string → paste into Vercel MONGODB_URI

## 5. First Login

1. Open your Vercel URL
2. Click **Register** — create your account
3. Go to **Settings** → fill ALL your details:
   - Name, Matric, Degree, Faculty Supervisor
   - Company, Industry Supervisor, Dates
4. Go to **Settings → AI Settings** → paste Gemini API key
   - Get FREE key from: https://aistudio.google.com/app/apikey

## How to Use

### Log a Week (Fast AI Method)
1. Go to **Log Book 1** → select a week
2. Set dates for each day
3. In the **"Quick AI Generation"** box, type a brief overview of your week
4. Add skills and tools used
5. Click **"Generate Full Week Logbook"** — AI fills all 5 days
6. Review/edit the generated content
7. Fill in Task Summaries (brief → click AI Expand)
8. Click **"Mark Week Complete"**

### Export PDF (Exact UM Template)
- In any Logbook page → click **Export PDF**
- Browser print dialog opens → Save as PDF
- The HTML matches the exact UM FSKTM logbook format

### Plan of Tasks
- Go to **Plan of Tasks** → enter brief tasks for each period
- Click **AI Expand** to generate professional bullet points
- Export PDF for submission

### Final Report
- Go to **Final Report** → fill each section briefly
- Click **AI Expand** on each section for full paragraphs
- Export PDF

## File Structure

```
interntrack-vercel/
├── src/
│   ├── app/
│   │   ├── api/              ← Next.js API routes (replaces Express)
│   │   │   ├── auth/         ← Login, register, profile
│   │   │   ├── weeks/        ← Week CRUD + analytics
│   │   │   └── docs/         ← Report + plan of tasks
│   │   ├── auth/             ← Login/register page
│   │   └── dashboard/        ← All dashboard pages
│   ├── lib/
│   │   ├── mongodb.ts        ← MongoDB Atlas connection
│   │   ├── auth.ts           ← JWT utilities
│   │   ├── gemini.ts         ← Gemini AI (free)
│   │   ├── api.ts            ← Frontend API client
│   │   └── pdfExport.ts      ← UM template HTML generator
│   ├── models/               ← Mongoose schemas
│   └── types/                ← TypeScript types
├── .env.example              ← Copy to .env.local for local dev
└── package.json              ← No puppeteer, Vercel-ready
```
