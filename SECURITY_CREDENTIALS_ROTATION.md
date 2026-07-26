# SECURITY CREDENTIALS ROTATION GUIDE

## 🔴 URGENT: Rotate Supabase Anon Key

The previous audit revealed that the Supabase anon key was exposed in the `.env` file which was committed to version control.

### Steps to Rotate the Key

1. **Go to Supabase Dashboard**
   - Navigate to: https://app.supabase.com/project/rrglnwwzhslzyvnfllpu/settings/api

2. **Generate New Anon Key**
   - Go to the "API" settings page
   - Find "Project API keys" section
   - Click "Regenerate" next to the anon key (or copy the "anon" public key)

3. **Update Your Local `.env` File**
   ```bash
   # Update with new key (do not commit this file!)
   VITE_SUPABASE_URL=https://rrglnwwzhslzyvnfllpu.supabase.co
   VITE_SUPABASE_ANON_KEY=your_new_anon_key_here
   ```

4. **For Team Members**
   - Share the new key via a secure channel (1Password, HashiCorp Vault, etc.)
   - Do NOT share via Slack, email, or chat

### Prevention Measures

- `.env` is now in `.gitignore` - it will never be committed again
- Only `.env.example` should be in the repository (template without real values)
- All developers should use their own local `.env` file

### If You Suspect the Key Was Compromised

1. Go to Supabase Dashboard → Settings → API
2. Click "Roll anon key" to invalidate the old key
3. Generate a fresh key
4. Update all environments (dev, staging, prod)