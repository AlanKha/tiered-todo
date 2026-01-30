# Tiers - Prioritized To-Do List

A beautiful, tiered to-do list application to help you prioritize what matters most. Features three tiers: **Urgent**, **Soon**, and **Backlog**.

Built with TanStack Start, Supabase, and Tailwind CSS.

## Features

- Three-tier prioritization system (Urgent, Soon, Backlog)
- Drag-and-drop to move tasks between tiers
- Google SSO authentication
- Email/password authentication
- Real-time sync across devices
- Responsive design (mobile + desktop)
- Apple-inspired clean UI

## Tech Stack

- **Frontend**: TanStack Start + React 19 + TypeScript
- **Styling**: Tailwind CSS 4
- **Database & Auth**: Supabase (PostgreSQL + Auth)
- **State Management**: TanStack Query
- **Drag & Drop**: dnd-kit
- **Animations**: Framer Motion

---

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Supabase

1. Go to [supabase.com](https://supabase.com) and create a free account
2. Click **New Project** and fill in the details
3. Wait for the project to be created

### 3. Create the Database Table

1. In your Supabase dashboard, go to **SQL Editor**
2. Copy and paste the contents of `supabase-schema.sql`
3. Click **Run** to execute the SQL

### 4. Configure Google OAuth (Optional but Recommended)

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Go to **APIs & Services** > **Credentials**
4. Click **Create Credentials** > **OAuth client ID**
5. Select **Web application**
6. Add authorized redirect URI:

   ```
   https://YOUR-PROJECT-ID.supabase.co/auth/v1/callback
   ```

   (Replace `YOUR-PROJECT-ID` with your actual Supabase project ID)
7. Copy the **Client ID** and **Client Secret**

8. In Supabase dashboard:
   - Go to **Authentication** > **Providers**
   - Find **Google** and enable it
   - Paste your Client ID and Client Secret
   - Save

### 5. Configure Environment Variables

1. In Supabase dashboard, go to **Settings** > **API**
2. Copy the **Project URL** and **anon public** key
3. Update your `.env` file:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
VITE_SITE_URL=http://localhost:3000
```

### 6. Run the App

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Development

```bash
# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run tests
npm run test

# Type check
npx tsc --noEmit
```

## Project Structure

```
src/
├── components/
│   ├── AddTodo.tsx       # Input for adding new todos
│   ├── MobileNav.tsx     # Bottom navigation for mobile
│   ├── TierColumn.tsx    # Column component for each tier
│   └── TodoCard.tsx      # Individual todo item card
├── lib/
│   ├── auth.tsx          # Auth context and hooks
│   ├── database.types.ts # TypeScript types
│   ├── queries.ts        # TanStack Query hooks
│   └── supabase.ts       # Supabase client
├── routes/
│   ├── __root.tsx        # Root layout
│   ├── app.tsx           # Main app (protected)
│   ├── index.tsx         # Redirect handler
│   └── login.tsx         # Login page
└── styles.css            # Global styles and theme
```

## Deployment

For production deployment, update `VITE_SITE_URL` to your production URL and configure the OAuth redirect URIs accordingly.

Popular deployment options:

- [Vercel](https://vercel.com)
- [Netlify](https://netlify.com)
- [Cloudflare Pages](https://pages.cloudflare.com)

---

## License

MIT
