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
- Configure `ADMIN_USER` and `ADMIN_PASS` privately in your deployment environment before exposing the admin portal. Use a unique, strong password; never commit real credentials or environment files to Git.
- For an existing deployment, rotate any previously used default credentials and review existing admin accounts. Keep the environment variables in sync with the intended admin credentials.

**Security:** Do not rely on default credentials. The server currently has fallback login values if the admin environment variables are unset. Configure both variables before deploying; changing a password only in the portal is not a substitute for securing the server configuration.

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
