# Next.js + Clerk + Supabase + Bun Project

A modern full-stack application built with Next.js, Clerk authentication, Supabase database, and Bun.

## Features

- ⚡ **Next.js 15** - React framework with App Router
- 🚀 **Bun** - Fast JavaScript runtime and package manager
- 🔐 **Clerk** - Complete authentication solution with prebuilt components
- 🗄️ **Supabase** - PostgreSQL database with Row Level Security
- 🎨 **Tailwind CSS** - Utility-first CSS framework
- 📱 **TypeScript** - Type-safe JavaScript
- 🛡️ **RLS Policies** - Automatic data isolation based on user identity

## Getting Started

### Prerequisites

- [Bun](https://bun.sh) installed on your machine
- A [Clerk](https://clerk.com) account and application
- A [Supabase](https://supabase.com) account and project

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd clerk-supabase
```

2. Install dependencies:
```bash
bun install
```

3. Set up environment variables:
```bash
# Option 1: Use the setup script (recommended)
./setup-env.sh

# Option 2: Manual setup
cp .env.example .env.local
```

4. Configure your services:
   - **Clerk**: Get your keys from [Clerk Dashboard](https://dashboard.clerk.com/apps) → API Keys
   - **Supabase**: Get your keys from [Supabase Dashboard](https://supabase.com/dashboard/project/_/settings/api) → Settings → API
   - Update `.env.local` with your credentials:

```env
# Clerk Configuration
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...

# Supabase Configuration (for database only)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Development

Start the development server:

```bash
bun dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Integration Setup

1. **Set up Clerk as Supabase Auth Provider**:
   - In Clerk Dashboard → Integrations → Supabase → Activate integration
   - Copy your Clerk domain
   - In Supabase Dashboard → Authentication → Providers → Add Clerk
   - Paste your Clerk domain

2. **Database Setup**:
   - Run the SQL in `supabase-setup.sql` in your Supabase SQL Editor
   - This creates a sample `tasks` table with RLS policies
   - Users can only access their own data automatically

### Project Structure

```
src/
├── app/                 # Next.js App Router pages
│   ├── layout.tsx      # Root layout with ClerkProvider
│   └── page.tsx        # Home page with Clerk authentication
├── lib/                # Utility functions
│   ├── supabase.ts     # Legacy Supabase client
│   ├── supabase-client.ts  # Client-side Supabase with Clerk
│   └── supabase-server.ts  # Server-side Supabase with Clerk
└── middleware.ts       # Clerk middleware for route protection
```

### Authentication

The project uses Clerk for authentication with Supabase as the database:

- **Clerk Authentication**: Prebuilt sign-in/sign-up components
- **Protected Routes**: Middleware automatically protects routes
- **User Session**: Persistent sessions with automatic refresh
- **Database Security**: RLS policies automatically restrict data access
- **User Management**: Built-in user profile and account management

### Deployment

1. **Vercel** (Recommended):
   ```bash
   bun add -g vercel
   vercel
   ```

2. **Other Platforms**:
   - Build the project: `bun run build`
   - Deploy the `out` directory

### Environment Variables

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Your Clerk publishable key |
| `CLERK_SECRET_KEY` | Your Clerk secret key |
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anonymous key |
| `SUPABASE_SERVICE_ROLE_KEY` | Your Supabase service role key (server-side only) |

### Scripts

- `bun dev` - Start development server
- `bun build` - Build for production
- `bun start` - Start production server
- `bun lint` - Run ESLint

## Troubleshooting

### Common Issues

1. **"Configuration Required" page**: This means your environment variables are not set up. Run `./setup-env.sh` and update the values.

2. **Build errors with missing modules**: Clear the build cache:
   ```bash
   rm -rf .next node_modules
   bun install
   ```

3. **Clerk authentication not working**: Ensure your Clerk keys are correct and your domain is configured in Supabase.

4. **Database access denied**: Make sure you've run the SQL setup from `supabase-setup.sql` in your Supabase dashboard.

## Integration Guide

For detailed setup instructions, see [CLERK_SUPABASE_INTEGRATION.md](./CLERK_SUPABASE_INTEGRATION.md).

This guide covers:
- Setting up Clerk as a Supabase third-party auth provider
- Creating RLS policies for data isolation
- Using Clerk hooks with Supabase client
- Troubleshooting common issues

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details.