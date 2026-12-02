# 🎓 ClubSphere – Campus Club Management Platform

**Discover Clubs. Connect with Communities. Create Experiences.**

ClubSphere is a web-based campus club management platform designed to simplify and centralize student club activities within a college. It provides a unified platform where students can explore clubs, apply for memberships, discover events, register for activities and stay connected with their campus community.

The platform also provides dedicated dashboards for club administrators and super administrators to manage memberships, events, attendance, announcements and overall campus club operations.

---

## 🚀 Key Features

### 👨‍🎓 Student Dashboard
- Explore and discover available college clubs.
- View club information and activities.
- Apply for club memberships.
- Track membership application status.
- Browse upcoming campus events.
- Register for events.
- View event tickets and registration history.
- Access the academic and event calendar.
- Receive notifications and announcements.
- Manage personal profile and account settings.

### 🏢 Club Admin Dashboard
- Manage club memberships and applications.
- View and manage club members.
- Create, update and manage events.
- Monitor event registrations.
- Manage event attendance.
- Record attendance using QR-based functionality.
- Publish club announcements.
- View club analytics and reports.

### 🛡️ Super Admin Dashboard
- Manage registered users.
- Review and approve clubs.
- Monitor club activities.
- Moderate campus events.
- View platform-wide analytics.
- Generate administrative reports.
- Maintain audit logs.
- Manage platform settings.

### 🎟️ Event Management
- Create and manage campus events.
- Allow students to register for events.
- Track event registration details.
- Manage attendance.
- Support QR-based attendance workflows.
- Maintain event-related information.

### 🔔 Notifications and Announcements
- Keep students informed about campus activities.
- Display club announcements.
- Provide notification updates.
- Help users stay updated with important information.

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js |
| Build Tool | Vite |
| Styling | CSS3 |
| Routing | React Router |
| Animations | Motion |
| Icons | Lucide React |
| Charts | Recharts |
| Backend / Database | Supabase |
| Authentication | Supabase Authentication |
| Database | PostgreSQL |
| QR Functionality | QR Code |
| Version Control | Git and GitHub |
| Deployment | Vercel |

---

## 🗄️ Database Structure

ClubSphere uses Supabase with PostgreSQL for persistent application data.

The primary database tables include:

| Table | Purpose |
|---|---|
| `profiles` | Stores user profile information and roles |
| `clubs` | Stores club information |
| `club_admins` | Maintains club administrator associations |
| `memberships` | Stores student club membership applications |
| `events` | Stores campus and club event information |
| `registrations` | Maintains student event registrations |
| `attendance` | Stores event attendance records |
| `announcements` | Stores club announcements |
| `notifications` | Stores user notifications |

---

## 🔐 User Roles

ClubSphere supports three primary user roles:

**1. Student**
- Discover clubs and events.
- Apply for memberships.
- Register for activities.
- Track applications and notifications.

**2. Club Admin**
- Manage club operations.
- Handle membership applications.
- Organize events and attendance.
- Publish announcements.

**3. Super Admin**
- Manage the overall platform.
- Approve and monitor clubs.
- Manage users and events.
- Access administrative analytics and reports.

---

## 📂 Project Structure

```text
clubsphere/
│
├── public/
│
├── src/
│   ├── assets/
│   │
│   ├── components/
│   │   ├── AuroraBackground.jsx
│   │   ├── Hero.jsx
│   │   ├── Navbar.jsx
│   │   └── ProtectedRoute.jsx
│   │
│   ├── context/
│   │   ├── AuthContext.jsx
│   │   └── ThemeContext.jsx
│   │
│   ├── data/
│   │
│   ├── hooks/
│   │
│   ├── layouts/
│   │
│   ├── lib/
│   │
│   ├── pages/
│   │
│   ├── App.jsx
│   ├── App.css
│   └── main.jsx
│
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
└── vite.config.js
```

---

## ⚙️ Installation and Setup

### Prerequisites

- Node.js
- npm
- Git
- Supabase account

### 1. Clone the repository

```bash
git clone https://github.com/Gokul-2808/clubsphere.git
```

### 2. Navigate to the project directory

```bash
cd clubsphere
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env.local` file in the project root:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_publishable_or_anon_key
```

Replace the placeholder values with your Supabase project credentials. Use only the public client key in the frontend. Never expose your Supabase service-role key.

### 5. Start the development server

```bash
npm run dev
```

Open the local URL displayed in your terminal.

### 6. Build for production

```bash
npm run build
```

---

## 🌐 Deployment

ClubSphere is designed for deployment using Vercel.

1. Push the project repository to GitHub.
2. Import the GitHub repository into Vercel.
3. Configure the Vite build settings.
4. Add the required Supabase environment variables.
5. Deploy the application.

**Build Command:**
```bash
npm run build
```

**Output Directory:**
```text
dist
```

---

## 🎯 Project Objectives

- Centralize campus club management activities.
- Improve student participation in extracurricular activities.
- Simplify club membership and event registration processes.
- Provide efficient administrative management tools.
- Improve communication between students and club administrators.
- Create a structured and accessible digital campus community.

---

## 🔮 Future Enhancements

- Advanced event recommendation system.
- Improved analytics and visualization.
- Enhanced real-time notifications.
- Additional campus engagement features.
- Mobile application integration.

---

## 👨‍💻 Developer

**Gokul K**

GitHub: https://github.com/Gokul-2808

Project: [ClubSphere](https://github.com/Gokul-2808/clubsphere)

---

## 📄 License

This project is developed for educational and campus management purposes. Licensing and reuse terms can be defined by the repository owner.

---

**ClubSphere – One Platform. Every Club. Endless Possibilities.**
