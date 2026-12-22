# 🚀 Ratul Shee — Full-Stack MERN Portfolio & Admin CMS

An ultra-modern, award-winning developer portfolio built on the **MERN Stack** (MongoDB Atlas, Express.js, Vanilla/React DOM, Node.js) featuring obsidian glassmorphism aesthetics, multi-theme accent switching, Web Audio synthesizer effects, interactive command terminal, MERN architecture pipeline simulator, automated Gmail notification dispatch, and a dedicated **Admin Portal (`/admin`)**.

---

## 🌟 Production Features

- ☁️ **Cloud Database:** Integrated with **MongoDB Atlas** Cloud Cluster (`Cluster0`).
- 📧 **Automated Gmail SMTP Integration:**
  - Auto-forwards copies of all visitor inquiries directly to your Gmail (`ratulshee6@gmail.com`).
  - Auto-sends confirmation receipts to visitors.
  - Built-in **Email Composer & Direct Reply** modal inside the Admin Panel.
- 🎨 **Multi-Theme Engine:** 4 futuristic themes (Emerald, Violet, Cyan, Amber) with instant persistence.
- 🎉 **Canvas Confetti Cannon:** Celebratory particle physics on message sends and CLI triggers.
- 📄 **Interactive Developer Resume:** Full-screen printable CV viewer modal.
- 🔒 **Secure Admin CMS (`/admin`):** Full CRUD for projects, skills, education, profile metadata, and visitor inquiries.
- 📦 **One-Click JSON Backup & Restore:** Snapshot and restore your entire database with 1 click.

---

## ⚡ Quick Start (Local Production Run)

### 1. Prerequisites
- **Node.js** (v18 or higher)
- **Active Internet Connection** (for MongoDB Atlas and Gmail SMTP)

### 2. Start the Server
```bash
npm start
```
*(Or use `npm run dev` for auto-reloading in development mode)*

### 3. Open in Browser
- 🌐 **Public Portfolio:** [http://localhost:5000](http://localhost:5000)
- 🔒 **Admin Portal:** [http://localhost:5000/admin](http://localhost:5000/admin)

---

## 🔑 Admin Access

- Open the Admin Portal at `/admin`.
- Configure `ADMIN_USER`, `ADMIN_PASS`, and a unique, cryptographically random `JWT_SECRET` (at least 32 characters) privately in your deployment environment. Never commit credentials or environment files.
- `ADMIN_USER` identifies the permitted admin. `ADMIN_PASS` is applied on the first successful login after setup or a deployment-password change. An existing account then uses its stored password, which can be changed in Admin Settings. An unchanged environment password cannot undo a subsequent in-app password change. Use a strong unique password of at most 72 UTF-8 bytes.
- Configure `GMAIL_APP_PASSWORD` privately if email delivery is needed. Email delivery is disabled without it; SMTP certificate verification stays enabled.

**Before deploying this change:** confirm the existing admin username matches `ADMIN_USER`, set a new private `ADMIN_PASS`, revoke any exposed Gmail app password through Google Account settings, and use a fresh `JWT_SECRET` to invalidate old sessions. Missing admin configuration disables authentication without disabling the public portfolio. Do not reuse credentials from Git history.

---

## 🌍 Cloud Deployment (Render / Railway / VPS)

To deploy to production cloud hosting (e.g., **Render**, **Railway**, **DigitalOcean**, or **AWS**):

1. **Push to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Production release: MERN Portfolio with MongoDB Atlas and Gmail SMTP"
   git branch -M main
   git remote add origin https://github.com/Ratul-Shee/portfolio.git
   git push -u origin main
   ```
