# Sahajanand Academy – Smart Board Exam Goal Planner 2027

Complete educational web platform for **Sahajanand Academy, Katargam, Surat, Gujarat**, designed for **GSEB Standard 10** students preparing for the **2027 Board Examination**.

## Official Academy Details
- **Academy Name**: Sahajanand Academy
- **Tagline**: Learn Today, Lead Tomorrow.
- **Contact**: `+91 98247 29068` (`tel:+919824729068`, `https://wa.me/919824729068`)
- **Official Logo Path**: `public/assets/sahajanand-logo.webp` (Place your exact original logo file here without altering colors or proportions.)
- **Branches**:
  1. 49, Panchdev Society, Ambatalavadi, Katargam, Surat, Gujarat, India.
  2. 310–311, Radhika Point, New Katargam, Variyav, Surat, Gujarat, India.
  3. 112, Ramnagar Society, Rashi Circle, Katargam, Surat, Gujarat, India.

## Tech Stack
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, React Router, Lucide Icons, Recharts
- **PDF Generation**: jsPDF + jsPDF-AutoTable (A4 branded PDFs)
- **Backend & Auth**: Supabase (PostgreSQL, Auth, Row Level Security)

## Setup Instructions

### 1. Place the Official Logo
Copy your original logo image to:
```
public/assets/sahajanand-logo.webp
```

### 2. Configure Supabase
1. Create a `.env` file from `.env.example`:
   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```
2. Open your Supabase Dashboard → **SQL Editor** and run in order:
   - `supabase/migrations/001_sa27_planner_schema.sql`
   - `supabase/migrations/002_rls_and_triggers.sql`
   *(These migrations are additive/non-destructive and preserve existing Sahajanand tables and data.)*

3. Create your first **Admin** account:
   - Register a user via `/register` (or Supabase Auth), then promote that user to `admin` in Supabase SQL Editor:
     ```sql
     UPDATE public.profiles
     SET role_id = (SELECT id FROM public.roles WHERE name = 'admin')
     WHERE email = 'your-admin-email@example.com';
     ```
4. Log in as **Admin** and configure:
   - **Exam Settings** → Official GSEB Board Examination 2027 date & time (`Asia/Kolkata`).
   - **Manage Subjects** → Official subjects, maximum marks, theory/internal marks, and assessment rules.
   - **Manage Chapters** → Subject-wise chapters for syllabus tracking.
   - **Manage Teachers** → Assign Teacher role and branch to faculty accounts.

### 3. Run Locally
```bash
npm install
npm run dev
```

### 4. Production Build
```bash
npm run build
```
