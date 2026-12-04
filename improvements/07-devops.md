# DevOps & DX Improvements

## #32 — Create .env.example file

**Priority:** 🟡 Medium  
**Problem:** README references `cp .env.example .env` but the file may not exist.
**Fix:** Create `.env.example`:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

---

## #33 — Set up .husky directory & hooks

**Priority:** 🟡 Medium  
**Problem:** `package.json` has `"prepare": "husky"` but `.husky/` directory wasn't found.
**Fix:** Run `npx husky init` and add:

- `.husky/pre-commit` — runs lint-staged
- `.husky/commit-msg` — runs commitlint

---

## #34 — Create commitlint.config.js

**Priority:** 🟡 Medium  
**Problem:** `@commitlint/config-conventional` is installed but no config file exists.
**Fix:** Create `commitlint.config.js`:

```js
export default { extends: ['@commitlint/config-conventional'] }
```

---

## #35 — Add engines field to package.json

**Priority:** 🟢 Low  
**Problem:** README says Node 18+ but no enforcement.
**Fix:** Add to `package.json`:

```json
"engines": { "node": ">=18" }
```

---

## #36 — Add Prettier configuration

**Priority:** 🟢 Low  
**Problem:** Only ESLint handles formatting. No consistent code style enforcement.
**Fix:** Install Prettier, create `.prettierrc`, add to lint-staged.

---

## #37 — Add Storybook for components

**Priority:** 🟢 Low  
**Problem:** 12+ components with no visual documentation.
**Fix:** Install Storybook, add stories for key components: Navbar, JobMap, JobCard, FormField, etc.
