# 🚀 Deploy to Vercel

This guide will help you deploy the Educational YouTube Insights Dashboard to Vercel.

## Prerequisites

1. A [Vercel account](https://vercel.com/signup) (free)
2. [Vercel CLI](https://vercel.com/cli) installed (optional, but recommended)

## Option 1: Deploy via Vercel Dashboard (Easiest)

### Step 1: Push to GitHub

1. Create a new repository on GitHub
2. Push your code:
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

### Step 2: Import to Vercel

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click "Add New" → "Project"
3. Import your GitHub repository
4. Vercel will auto-detect the configuration from `vercel.json`
5. Click "Deploy"

### Step 3: Done! 🎉

Your app will be live at: `https://your-project-name.vercel.app`

---

## Option 2: Deploy via Vercel CLI

### Step 1: Install Vercel CLI

```bash
npm install -g vercel
```

### Step 2: Login to Vercel

```bash
vercel login
```

### Step 3: Deploy

```bash
# From the project root directory
vercel

# Follow the prompts:
# - Set up and deploy? Yes
# - Which scope? (select your account)
# - Link to existing project? No
# - What's your project's name? (enter a name)
# - In which directory is your code located? ./
```

### Step 4: Deploy to Production

```bash
vercel --prod
```

---

## Configuration

### Environment Variables

The YouTube API key is already configured in `vercel.json`. If you want to change it:

1. Go to your project in Vercel Dashboard
2. Settings → Environment Variables
3. Add: `YOUTUBE_API_KEY` = `your-api-key-here`

### Custom Domain (Optional)

1. Go to your project in Vercel Dashboard
2. Settings → Domains
3. Add your custom domain
4. Follow DNS configuration instructions

---

## What Gets Deployed

✅ **Frontend** (React + Vite)
- Optimized production build
- Static assets with CDN
- Fast global delivery

✅ **API** (Mock Server)
- Serverless functions
- YouTube Data API integration
- Automatic scaling

---

## Local Development

To run locally before deploying:

```bash
# Terminal 1 - Mock Server
cd mock-server
npm install
npm start

# Terminal 2 - Frontend
cd frontend
npm install
npm run dev
```

Visit: `http://localhost:3000`

---

## Troubleshooting

### Build Fails

If the build fails, check:
1. All dependencies are in `package.json`
2. Node version compatibility (use Node 18+)
3. Build logs in Vercel dashboard

### API Not Working

If API calls fail:
1. Check YouTube API key is valid
2. Check API quota hasn't been exceeded
3. Check browser console for errors

### Need Help?

- [Vercel Documentation](https://vercel.com/docs)
- [Vercel Support](https://vercel.com/support)

---

## Cost

✅ **100% FREE** on Vercel's Hobby plan:
- Unlimited deployments
- Automatic HTTPS
- Global CDN
- Serverless functions
- 100GB bandwidth/month

Perfect for this project! 🎉
