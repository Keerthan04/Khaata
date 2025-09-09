# 🧾 Khaata

**Khaata** is a simple and effective expense sharing app built for PGs, roommates, and small groups of friends.  
It helps you track shared expenses, split bills fairly, and settle balances without confusion.  

---

## 🚀 Features

- 🔐 **User Authentication**
  - Sign up with **Name, Phone Number, and Password**
  - Login for returning users with **Phone Number + Password**
  - User data stored securely in Firebase Authentication & Firestore

- 👥 **Groups**
  - Create groups for your PG, trips, or flatmates
  - Add members using phone numbers
  - Members automatically see groups when they log in

- 💸 **Expenses**
  - Add new expenses with **title, amount, paid by, shared with, and split type**
  - Supports **equal split** or **custom split**
  - Track who has paid and who hasn’t
  - Expenses move to **Completed** once fully settled

- 📊 **Group Dashboard**
  - Active vs Completed expenses
  - Clear overview of who owes how much
  - Expense history for transparency

- 🔔 **Notifications**
  - Alerts for new expenses, payments, and settlements
  - In-app notifications (Firebase Cloud Messaging optional)

- 📱 **Mobile-First UI**
  - Built with **Next.js, TypeScript, TailwindCSS, and Shadcn UI**
  - Clean, responsive design optimized for small screens

---

## 🛠️ Tech Stack

- [Next.js 14+](https://nextjs.org/) – React framework with App Router
- [TypeScript](https://www.typescriptlang.org/) – Type safety
- [TailwindCSS](https://tailwindcss.com/) – Utility-first styling
- [Shadcn UI](https://ui.shadcn.com/) – Beautiful, accessible components
- [Firebase](https://firebase.google.com/) – Auth, Firestore, Cloud Messaging
