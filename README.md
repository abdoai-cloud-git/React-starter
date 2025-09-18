# React + Firebase Starter Template

A clean, production-minded React + TypeScript + Vite starter wired to Firebase (Auth, Firestore, optional Analytics). It includes a working example feature (Notes) with authentication, protected routes, CRUD, and realtime updates — designed to be extended quickly and safely.


## 1) Quick Start

### Prerequisites
- Node.js LTS (v18+ recommended) and npm
- A Firebase project with:
  - Firestore Database enabled (Native mode)
  - Authentication → Email/Password enabled
  - Authentication → Settings → Authorized domains includes `localhost`

### Install & Run
1) Clone or download this repository
2) Install dependencies
```bash
npm install
```
3) Create `.env.local` in the project root and add your Firebase config
```bash
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
# Optional
VITE_FIREBASE_MEASUREMENT_ID=G-XXXXXXX
```
4) Start the dev server
```bash
npm run dev
```
5) Open the app at http://localhost:5173/


## 2) Configuration

### Firebase Rules (Recommended)
Use rules that restrict reads/writes to the authenticated user’s own documents. Example (for a `notes` collection):
```js
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /notes/{noteId} {
      allow create: if request.auth != null
                    && request.resource.data.userId == request.auth.uid;
      allow read: if request.auth != null
                  && resource.data.userId == request.auth.uid;
      allow update, delete: if request.auth != null
                            && resource.data.userId == request.auth.uid;
    }
  }
}
```

### Environment Variables
- Stored in `.env.local` at the project root
- All Firebase values are required except `VITE_FIREBASE_MEASUREMENT_ID` (optional for Analytics)
- After changing env vars, restart the dev server

### Optional Analytics
`services/firebaseConfig.ts` will initialize Analytics only if:
- `VITE_FIREBASE_MEASUREMENT_ID` is set, and
- the current environment/browser supports Analytics.


## 3) How to Extend (Usage Examples & Best Practices)

This template is designed for incremental feature development with clean boundaries between UI, state, data, and routing.

### Add a New Feature (e.g., Tasks)
1) Data model: define a TypeScript interface in `types.ts`
2) Service layer: add Firestore helpers in `services/` (e.g., `tasksService.ts`)
   - Keep all Firestore reads/writes here
   - Map Firestore documents to strong types
   - Prefer client-side sorting during early development to avoid composite index requirements; or add indexes if you need server-side `orderBy`
3) Page/route: add a new page in `pages/` and wire it in `App.tsx` and `router/ProtectedRoute.tsx` if it requires auth
4) UI components: compose reusable components from `components/common/`
5) State/UX: use `contexts/` and `hooks/` for app-wide state, toasts, and theming

### Firestore Best Practices Used Here
- Service-layer isolation (no Firestore calls in components)
- Safe document mapping that handles Firestore Timestamps and numbers
- Client-side sort by `createdAt` during development to avoid index friction; switch to server-side `orderBy` and create indexes when you’re ready
- Use `createdAt` consistently; you may switch to server timestamps later (`serverTimestamp()`). This template is compatible with either.

### UX/DevX Patterns
- `ToastContext` for user-visible feedback (success/error/info)
- `ConfirmationModal` for destructive actions
- `Spinner` for loading states
- `ProtectedRoute` gate for authenticated areas


## 4) Project Structure
```
react-firebase-starter/
├─ .env.local                # Local env vars (not committed)
├─ App.tsx                   # Routes and app shell
├─ components/
│  └─ common/
│     ├─ ConfirmationModal.tsx
│     ├─ Header.tsx
│     ├─ Spinner.tsx
│     └─ ToastContainer.tsx
├─ contexts/
│  ├─ AuthContext.tsx        # Auth state via Firebase Auth
│  ├─ ThemeContext.tsx       # Light/dark theme state
│  └─ ToastContext.tsx       # App-wide toast system
├─ hooks/
│  ├─ useAuth.ts
│  ├─ useTheme.ts
│  └─ useToast.ts
├─ pages/
│  ├─ AuthPage.tsx
│  ├─ DashboardPage.tsx      # Notes feature (CRUD + realtime)
│  └─ HomePage.tsx
├─ router/
│  └─ ProtectedRoute.tsx
├─ services/
│  ├─ firebaseConfig.ts      # Firebase initialization (Auth, Firestore, Analytics opt-in)
│  └─ firestoreService.ts    # Notes service and subscriptions
├─ types.ts                  # Shared types (e.g., Note)
├─ tsconfig.json
├─ vite.config.ts
└─ docs/
   └─ architecture.svg       # High-level architecture diagram
```


## 5) Contributing (to your fork or team template)
- Branching: create feature branches (`feat/…`), fix branches (`fix/…`)
- Commits: write clear messages (scope + summary)
- Code style: keep components small, use the service layer for data access, and contexts/hooks for state and cross-cutting concerns
- Type safety: prefer explicit interfaces/types; run a type check before PRs:
```bash
npx tsc --noEmit
```
- Testing: add unit tests around `services/` as you grow (recommend Vitest + React Testing Library)
- PRs: include screenshots/GIFs for UI changes and note any schema/rule updates


## 6) Troubleshooting

### Blank Page on Startup
- Ensure `.env.local` contains all `VITE_FIREBASE_*` values
- Restart the dev server after editing env vars
- Check the browser console and terminal for errors

### Firestore Permission Errors
- Verify you published the Firestore rules (not Storage rules)
- Confirm you’re authenticated
- Ensure `userId` set on documents matches `auth.uid`

### Analytics Initialization Errors
- Safe to ignore in development — Analytics initializes only when supported
- Remove `VITE_FIREBASE_MEASUREMENT_ID` to disable Analytics altogether

### “Index Required” Errors
- During early development, prefer client-side sorting
- If you need server-side `orderBy`, follow the Firebase console link to create the index

### TypeScript Errors (JSX / React Types)
- Ensure `@types/react` and `@types/react-dom` are installed as dev dependencies
- `tsconfig.json` should include types for: `node`, `vite/client`, `react`, `react-dom`
- Avoid relying on the global `JSX` namespace; prefer `React.ReactNode` for component children


## 7) License & Attribution

### License
This template is intended to be used under the MIT License. To formalize it in your fork:
1) Create a `LICENSE` file at the repository root
2) Paste the MIT License text below and update the year and copyright holder

MIT License

Copyright (c) [YEAR] [YOUR NAME OR ORGANIZATION]

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

### Attribution
If you use this template, please keep a note in your README such as:
> Based on the React + Firebase Starter Template.

Attribution is appreciated but not required under MIT. Retain copyright and license notices when distributing.


## 8) Scripts
- `npm run dev` — Start the Vite dev server
- `npm run build` — Production build
- `npm run preview` — Preview the production build locally
- `npm run lint` — Run ESLint with zero warnings allowed
- `npm run lint:fix` — Auto-fix lint issues where possible
- `npm run format` — Format code with Prettier
- `npm run test` — Run tests once (CI mode)
- `npm run test:watch` — Run tests in watch mode during development
- `npm run coverage` — Run tests with coverage; outputs text summary and HTML report


## 9) Testing & Coverage

### Run tests
```bash
npm run test
# or during development
npm run test:watch
```

### Generate and view coverage
```bash
npm run coverage
```
- A text summary prints in the terminal
- An HTML report is generated at `coverage/index.html` — open it in your browser for a detailed, per-file view

### Coverage thresholds and exclusions
- Minimum coverage thresholds are configured in:
  <mcfile name="vitest.config.ts" path="d:\trae SoLO\react-firebase-starter\vitest.config.ts"></mcfile>
  - Statements: 5%
  - Branches: 10%
  - Functions: 10%
  - Lines: 5%
- Common non-source files are excluded from coverage (e.g., type definitions, config files, docs, generated coverage output). Adjust `coverage.exclude` or thresholds in the same config file if needed.

Tip: Start with low thresholds (as configured) and raise them gradually as you add tests.


## 10) Continuous Integration (CI)

This project includes a GitHub Actions workflow that runs on all pushes and pull requests:
<mcfile name="ci.yml" path="d:\trae SoLO\react-firebase-starter\.github\workflows\ci.yml"></mcfile>

What it does:
- Checks out the repository
- Sets up Node.js 20 with npm caching
- Installs dependencies with `npm ci`
- Runs ESLint via `npm run lint`
- Runs tests with coverage via `npm run coverage`
- Uploads the HTML coverage folder as an artifact named `coverage-report`

Notes:
- Coverage thresholds from <mcfile name="vitest.config.ts" path="d:\trae SoLO\react-firebase-starter\vitest.config.ts"></mcfile> are enforced in CI.
- You can download the `coverage-report` artifact from the Actions run or the PR checks page.
- To change Node version or steps, edit the workflow file above.


## 11) Roadmap Ideas (Optional)
- Server timestamps for `createdAt`
- Re-enable server-side ordering with Firestore indexes
- ESLint/Prettier + CI checks
- Unit tests for services and smoke tests for pages
- Additional example feature (e.g., Tasks) to demonstrate patterns further
