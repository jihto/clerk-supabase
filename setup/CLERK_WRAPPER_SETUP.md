# Clerk Wrapper Setup Guide for Supabase

This guide will help you enable the Clerk wrapper in Supabase to query Clerk data directly from your Postgres database using Foreign Data Wrappers (FDW).

## Overview

The Clerk Wrapper is a WebAssembly (Wasm) foreign data wrapper that allows you to read data from Clerk for use within your Postgres database. This enables you to query Clerk users, organizations, and other data directly from SQL.

## Prerequisites

- Supabase project with database access
- Clerk account with API key
- Access to Supabase SQL Editor

## Step 1: Enable Wrappers Extension

First, enable the Wrappers extension in your Supabase database:

```sql
-- Enable the wrappers extension
CREATE EXTENSION IF NOT EXISTS wrappers WITH SCHEMA extensions;
```

## Step 2: Enable the Clerk Wrapper

Enable the Wasm foreign data wrapper:

```sql
-- Enable the Wasm foreign data wrapper
CREATE FOREIGN DATA WRAPPER wasm_wrapper
  HANDLER wasm_fdw_handler
  VALIDATOR wasm_fdw_validator;
```

## Step 3: Store Your Clerk Credentials 

Store your Clerk API key securely using Vault:

```sql
-- Save your Clerk API key in Vault and retrieve the created key_id
SELECT vault.create_secret(
  '<YOUR_CLERK_API_KEY>', -- Replace with your actual Clerk API key
  'clerk',
  'Clerk API key for Wrappers'
);
```

**Note:** Save the `key_id` returned from this query - you'll need it in the next step.

## Step 4: Create Clerk Server Connection

### With Vault (Recommended)

```sql
CREATE SERVER clerk_server
  FOREIGN DATA WRAPPER wasm_wrapper
  OPTIONS (
    fdw_package_url 'https://github.com/supabase/wrappers/releases/download/wasm_clerk_fdw_v0.2.0/clerk_fdw.wasm',
    fdw_package_name 'supabase:clerk-fdw',
    fdw_package_version '0.2.0',
    fdw_package_checksum '89337bb11779d4d654cd3e54391aabd02509d213db6995f7dd58951774bf0e37',
    api_url 'https://api.clerk.com/v1',
    api_key_id '<KEY_ID_FROM_VAULT>' -- Replace with the key_id from Step 3
  );
```

### Without Vault

```sql
CREATE SERVER clerk_server
  FOREIGN DATA WRAPPER wasm_wrapper
  OPTIONS (
    fdw_package_url 'https://github.com/supabase/wrappers/releases/download/wasm_clerk_fdw_v0.2.0/clerk_fdw.wasm',
    fdw_package_name 'supabase:clerk-fdw',
    fdw_package_version '0.2.0',
    fdw_package_checksum '89337bb11779d4d654cd3e54391aabd02509d213db6995f7dd58951774bf0e37',
    api_url 'https://api.clerk.com/v1',
    api_key '<YOUR_CLERK_API_KEY>' -- Replace with your actual Clerk API key
  );
```

## Step 5: Create Schema for Clerk Tables

Create a dedicated schema to hold all Clerk foreign tables:

```sql
-- Create schema for Clerk foreign tables
CREATE SCHEMA IF NOT EXISTS clerk;
```

## Step 6: Import Clerk Foreign Tables

### Import All Tables

```sql
-- Import all Clerk foreign tables
IMPORT FOREIGN SCHEMA clerk FROM SERVER clerk_server INTO clerk;
```

### Import Selected Tables Only

```sql
-- Import only specific tables (e.g., users and organizations)
IMPORT FOREIGN SCHEMA clerk
  LIMIT TO ("users", "organizations")
  FROM SERVER clerk_server INTO clerk;
```

### Import All Except Selected Tables

```sql
-- Import all tables except specific ones
IMPORT FOREIGN SCHEMA clerk
  EXCEPT ("saml_connections", "oauth_applications")
  FROM SERVER clerk_server INTO clerk;
```

## Step 7: Available Clerk Objects

The wrapper supports the following Clerk objects:

| Object Name | Description |
|-------------|-------------|
| `allowlist_identifiers` | List of allowed sign-up identifiers |
| `blocklist_identifiers` | List of blocked sign-up identifiers |
| `domains` | Custom domains |
| `invitations` | User invitations |
| `jwt_templates` | JWT templates |
| `oauth_applications` | OAuth applications |
| `organizations` | Organizations |
| `organization_invitations` | Organization invitations |
| `organization_memberships` | Organization memberships |
| `redirect_urls` | Whitelisted redirect URLs |
| `saml_connections` | SAML connections |
| `users` | Users |

## Support

- [Supabase Wrappers Documentation](https://supabase.com/docs/guides/database/extensions/wrappers)
- [Clerk API Documentation](https://clerk.com/docs/reference/backend-api)
- [Supabase Community](https://github.com/supabase/supabase/discussions)

## License

This guide is provided as-is. Please refer to Supabase and Clerk documentation for the most up-to-date information.
