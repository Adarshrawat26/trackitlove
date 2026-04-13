<div align="center">

# 📅 Trackitlove

![Category](https://img.shields.io/badge/Category-Scalable_Product-brightgreen?style=for-the-badge)
![Stack](https://img.shields.io/badge/Stack-Next.js_14_+_Prisma-blue?style=for-the-badge)
![Status](https://img.shields.io/badge/Status-Active-success?style=for-the-badge)

> Your habits, your calendar, your life — all tracked in one beautiful dashboard.

</div>

---

## 📋 Overview

Trackitlove is a full-stack personal productivity platform that unifies habit tracking with streaks, todo management, and Google Calendar integration into a single cohesive dashboard. Built with Next.js 14 and Prisma ORM, it gives users real-time visibility into their daily routines and long-term patterns. Designed for individuals who want to build consistency and stay organized without juggling multiple tools.

## 🚀 Category & Code Quality

| Attribute | Rating |
|-----------|--------|
| 🏢 **Category** | 🚀 Scalable Product |
| ⭐ **Code Quality** | ⭐⭐⭐⭐⭐ (5/5) |
| 🔥 **Completion** | ~75% MVP |
| 💼 **Industry Fit** | SaaS / Consumer Productivity |

## ✨ Features

- ✅ Habit tracking with streak counters and visual progress
- ✅ Todo management with priorities and due dates
- ✅ Google Calendar integration via OAuth (googleapis)
- ✅ Interactive dashboard with FullCalendar (day/week/time grid views)
- ✅ NextAuth authentication with OAuth providers
- ✅ Prisma ORM with type-safe database access
- ✅ Global state management with Zustand
- ✅ Toast notifications and smooth UX with Tailwind CSS

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14, React 18, TypeScript, Tailwind CSS 3 |
| State | Zustand |
| Auth | NextAuth v4, Google OAuth |
| ORM | Prisma |
| Calendar | FullCalendar (React), Google Calendar API |
| UI Utils | lucide-react, tailwind-merge, clsx, date-fns |
| Notifications | react-hot-toast |

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- A Google Cloud project with OAuth credentials and Calendar API enabled
- A database (SQLite for local dev, PostgreSQL for production)

### Installation

```bash
git clone https://github.com/Adarshrawat26/trackitlove
cd trackitlove
npm install
```

### Environment Setup

Create a `.env.local` file:

```env
DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET="your-secret"
NEXTAUTH_URL="http://localhost:3000"
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
```

### Run the App

```bash
npx prisma generate
npx prisma db push
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 📈 Roadmap — What Can Be Built Next

- [ ] Mobile app (React Native / Expo) with push reminders
- [ ] Shared habits and team/couple tracking mode
- [ ] Analytics dashboard with heatmaps and streak history charts
- [ ] Reminder notifications (email + push)
- [ ] Social features — habit challenges and leaderboards
- [ ] Recurring todo templates and smart scheduling
- [ ] Weekly/monthly productivity reports (PDF export)

## 🤝 Contributing

Contributions are welcome! Fork the repo, create a feature branch, and open a pull request.

---

<div align="center">
Made with ❤️ by <a href="https://github.com/Adarshrawat26">Adarshrawat26</a>
</div>
