# Optional demo accounts

Default: off. Use only a dedicated LEGACY sandbox. Review and apply 0002_demo_preferences.sql there, configure the email return URL, provision two test users, and set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (public client key only). Enable VITE_LEGACY_AUTH=enabled on a preview first. Verify each user can reload their preference and cannot read or change the other user's row. Confirm sign-out and anonymous denial before enabling elsewhere. Unset the flag and rebuild to disable. No financial data is persisted.
