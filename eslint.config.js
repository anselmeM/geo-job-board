import js from '@eslint/js'
import globals from 'globals'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: { ...globals.browser, ...globals.node, ...globals.mocha },
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    rules: {
      'react-refresh/only-export-components': 'off',
      'no-unused-vars': ['warn', { varsIgnorePattern: '^(err|otp|onClose|onJobSelect|onUpload|navigate|selectedJob|handleRun|handleDelete|setJobs|SearchAutocomplete|user|BrowserRouter|Routes|Route|Navigate|AuthProvider|Navbar|ProtectedRoute|Landing|Login|Register|Dashboard|JobSearch|JobDetail|CreateJob|EditJob|EmployerDashboard|CandidateDashboard|Profile|ForgotPassword|ResetPassword|CompanyProfile|JobAnalytics|MobileCandidate|_)' }],
    },
  },
])
