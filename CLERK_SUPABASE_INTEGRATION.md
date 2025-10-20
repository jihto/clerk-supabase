# Clerk + Supabase Integration Guide

This guide will help you set up a complete integration between Clerk (authentication) and Supabase (database) using the native Supabase integration method.

## Overview

This integration provides:
- **Clerk Authentication**: Complete user management with prebuilt components
- **Supabase Database**: PostgreSQL with Row Level Security (RLS)
- **Automatic Data Sync**: Webhooks sync user data from Clerk to Supabase
- **Secure Access**: RLS policies ensure users only access their own data

## Prerequisites

- [Clerk](https://clerk.com) account and application
- [Supabase](https://supabase.com) account and project
- Next.js project with Bun

## Step 1: Clerk Dashboard Setup

### A. Create Clerk Application

1. Go to [Clerk Dashboard](https://dashboard.clerk.com)
2. Create a new application or select existing one
3. Note your **Publishable Key** and **Secret Key**

### B. Enable Supabase Integration

1. In Clerk Dashboard, navigate to **Integrations** → **Supabase**
2. Click **Activate Supabase integration**
3. Copy the **Clerk Domain** (e.g., `https://clerk.your-app.com`)
4. This domain will be used to configure Supabase

## Step 2: Supabase Dashboard Setup

### A. Configure Clerk as Auth Provider

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Navigate to **Authentication** → **Providers**
4. Click **Add provider**
5. Select **Clerk** from the list
6. Paste your **Clerk Domain** from Step 1
7. Save the configuration

### B. Create Database Schema

1. Go to **SQL Editor** in Supabase Dashboard
2. Run the SQL from `supabase-setup.sql`:

```sql
-- Create profiles table with Clerk user ID as primary key
CREATE TABLE IF NOT EXISTS profiles (
  id TEXT PRIMARY KEY, -- This will be the Clerk user ID
  email TEXT UNIQUE NOT NULL,
  first_name TEXT,
  last_name TEXT,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create tasks table with user_id referencing profiles
CREATE TABLE IF NOT EXISTS tasks (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  completed BOOLEAN DEFAULT FALSE,
  user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security (RLS) on both tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for profiles table
CREATE POLICY "Users can view their own profile" ON profiles
  FOR SELECT USING (auth.jwt()->>'sub' = id);

CREATE POLICY "Users can update their own profile" ON profiles
  FOR UPDATE USING (auth.jwt()->>'sub' = id);

CREATE POLICY "Users can insert their own profile" ON profiles
  FOR INSERT WITH CHECK (auth.jwt()->>'sub' = id);

-- Create RLS policies for tasks table
CREATE POLICY "Users can view their own tasks" ON tasks
  FOR SELECT USING (auth.jwt()->>'sub' = user_id);

CREATE POLICY "Users can insert their own tasks" ON tasks
  FOR INSERT WITH CHECK (auth.jwt()->>'sub' = user_id);

```

## Step 3: Environment Variables

Create `.env.local` file with the following variables:

```env
# Clerk Configuration
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
CLERK_WEBHOOK_SECRET=whsec_...

# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### How to Get These Values:

**Clerk Keys:**
- Go to Clerk Dashboard → **API Keys**
- Copy **Publishable Key** and **Secret Key**

**Supabase Keys:**
- Go to Supabase Dashboard → **Settings** → **API**
- Copy **Project URL** and **anon public** key
- Copy **service_role** key (for webhooks)

**Clerk Webhook Secret:**
- Go to Clerk Dashboard → **Webhooks**
- Create a new webhook endpoint: `https://your-domain.com/api/webhooks/clerk`
- Select events: `user.created`, `user.updated`, `user.deleted`
- Copy the **Signing Secret**

## Step 4: Webhook Configuration

### A. Set Up Clerk Webhook

1. In Clerk Dashboard, go to **Webhooks**
2. Click **Add Endpoint**
3. Set URL to: `https://your-domain.com/api/webhooks/clerk`
4. Select these events:
   - `user.created`
   - `user.updated` 
   - `user.deleted`
5. Copy the **Signing Secret** to `CLERK_WEBHOOK_SECRET`

### B. Test Webhook (Optional)

For local development, use [ngrok](https://ngrok.com) to expose your local server:

```bash
# Install ngrok
npm install -g ngrok

# Expose local port 3000
ngrok http 3000

# Use the ngrok URL in Clerk webhook configuration
# Example: https://abc123.ngrok.io/api/webhooks/clerk
```

## Step 5: Code Implementation

### A. Supabase Client with Clerk Integration

The project includes custom Supabase clients that automatically inject Clerk session tokens:

**Client-side (`src/lib/supabase-client.ts`):**
```typescript
import { createClient } from '@supabase/supabase-js'

export function createClerkSupabaseClient(sessionToken: string | null) {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      global: {
        headers: {
          Authorization: sessionToken ? `Bearer ${sessionToken}` : '',
        },
      },
    }
  )
}
```

**Server-side (`src/lib/supabase-server.ts`):**
```typescript
import { createClient } from '@supabase/supabase-js'
import { auth } from '@clerk/nextjs/server'

export async function createServerSupabaseClient() {
  const { getToken } = await auth()
  const token = await getToken()
  
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      global: {
        headers: {
          Authorization: token ? `Bearer ${token}` : '',
        },
      },
    }
  )
}
```

### B. Using in Components

**Client Component Example:**
```typescript
'use client'
import { useUser, useSession } from '@clerk/nextjs'
import { createClerkSupabaseClient } from '@/lib/supabase-client'

export default function MyComponent() {
  const { user } = useUser()
  const { session } = useSession()
  
  useEffect(() => {
    if (session) {
      session.getToken().then(token => {
        const supabase = createClerkSupabaseClient(token)
        // Use supabase client with automatic authentication
      })
    }
  }, [session])
}
```

**Server Component Example:**
```typescript
import { createServerSupabaseClient } from '@/lib/supabase-server'

export default async function ServerComponent() {
  const supabase = await createServerSupabaseClient()
  const { data } = await supabase.from('tasks').select()
  // Data is automatically filtered by RLS policies
}
```

## Step 6: Testing the Integration

### A. Test Authentication Flow

1. Start your development server: `bun dev`
2. Visit `http://localhost:3000`
3. Click **Sign Up** to create a new account
4. Verify you can sign in and see the dashboard

### B. Test Database Access

1. Sign in to your application
2. Try creating a task
3. Check Supabase Dashboard → **Table Editor** → **tasks**
4. Verify the task was created with your user ID

### C. Test Webhook Sync

1. Create a new user account
2. Check Supabase Dashboard → **Table Editor** → **profiles**
3. Verify the user profile was automatically created
4. Update your profile in Clerk Dashboard
5. Verify the changes sync to Supabase

## Step 7: Row Level Security (RLS)

The integration uses RLS policies to ensure data security:

### How RLS Works

1. **Authentication**: Clerk session token contains user ID
2. **Authorization**: Supabase validates token and extracts user ID
3. **Data Access**: RLS policies restrict queries based on user ID

### Policy Examples

**View Own Tasks:**
```sql
CREATE POLICY "Users can view their own tasks" ON tasks
  FOR SELECT USING (auth.jwt()->>'sub' = user_id);
```

**Insert Own Tasks:**
```sql
CREATE POLICY "Users can insert their own tasks" ON tasks
  FOR INSERT WITH CHECK (auth.jwt()->>'sub' = user_id);
```

### Testing RLS

1. Create two different user accounts
2. Each user should only see their own tasks
3. Users cannot access other users' data

## Troubleshooting

### Common Issues

**1. "Invalid JWT" Error**
- Verify Clerk domain is correctly configured in Supabase
- Check that Clerk integration is activated
- Ensure environment variables are correct

**2. "RLS Policy Violation"**
- Verify RLS is enabled on tables
- Check that policies are correctly created
- Ensure user ID matches between Clerk and database

**3. Webhook Not Working**
- Verify webhook URL is accessible
- Check webhook secret is correct
- Ensure webhook events are selected
- Check server logs for errors

**4. Data Not Syncing**
- Verify webhook endpoint is working
- Check Supabase service role key
- Ensure database schema is created
- Verify webhook events are configured

### Debug Steps

1. **Check Clerk Integration:**
   ```bash
   # Test Clerk authentication
   curl -H "Authorization: Bearer YOUR_TOKEN" \
        https://your-project.supabase.co/rest/v1/profiles
   ```

2. **Check Webhook:**
   ```bash
   # Test webhook endpoint
   curl -X POST https://your-domain.com/api/webhooks/clerk \
        -H "Content-Type: application/json" \
        -d '{"type": "user.created", "data": {...}}'
   ```

3. **Check Database:**
   ```sql
   -- Verify RLS policies
   SELECT * FROM pg_policies WHERE tablename = 'tasks';
   
   -- Check user data
   SELECT * FROM profiles;
   SELECT * FROM tasks;
   ```

## Production Deployment

### A. Environment Variables

Set these in your production environment:
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
- `CLERK_SECRET_KEY`
- `CLERK_WEBHOOK_SECRET`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

### B. Webhook URL

Update Clerk webhook URL to your production domain:
```
https://your-production-domain.com/api/webhooks/clerk
```

### C. Security Considerations

1. **Never expose service role key** in client-side code
2. **Use HTTPS** for all webhook endpoints
3. **Validate webhook signatures** (already implemented)
4. **Monitor webhook logs** for errors
5. **Regular security audits** of RLS policies

## Advanced Features

### A. Custom User Metadata

Add custom fields to profiles table:
```sql
ALTER TABLE profiles ADD COLUMN phone TEXT;
ALTER TABLE profiles ADD COLUMN company TEXT;
```

### B. Organization Support

For multi-tenant applications:
```sql
CREATE TABLE organizations (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE organization_members (
  user_id TEXT REFERENCES profiles(id),
  organization_id TEXT REFERENCES organizations(id),
  role TEXT DEFAULT 'member',
  PRIMARY KEY (user_id, organization_id)
);
```

### C. Real-time Subscriptions

Enable real-time updates:
```typescript
const supabase = createClerkSupabaseClient(sessionToken)

supabase
  .channel('tasks')
  .on('postgres_changes', 
    { event: 'INSERT', schema: 'public', table: 'tasks' },
    (payload) => console.log('New task:', payload)
  )
  .subscribe()
```

## Support

- [Clerk Documentation](https://clerk.com/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [Integration Examples](https://github.com/clerkinc/clerk-supabase-examples)

## License

MIT License - see LICENSE file for details.
