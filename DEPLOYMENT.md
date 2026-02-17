# Relatify CRM Deployment

## Recommended Platform
- Vercel for Next.js app
- Supabase hosted project for DB/Auth

## 1. Supabase
1. Create project.
2. Run all migrations (`supabase db push`).
3. Enable Email provider in Auth.
4. Set Auth URL configuration:
- Site URL: your production domain
- Redirect URLs: `https://your-domain/**`

## 2. Environment Variables
Set in Vercel:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## 3. Deploy
1. Push repository to Git provider.
2. Import project in Vercel.
3. Build command: `npm run build`.
4. Deploy.

## 4. Post-deploy Verification
1. Signup -> onboarding -> dashboard
2. Create lead/account/contact/deal/activity
3. Deal stage move + won/lost
4. Reports load and filters work
5. Settings pages save correctly
6. Team invite creates in-app notification
7. Global search returns mixed entity results
8. Language switching works (`en/tr/de/es`)

## 5. Security Verification
Run manual checks in production:
1. Cross-company access blocked
2. Member role cannot run admin-only actions
3. Deleting/removing members does not leak access
4. Notification endpoints return only recipient data

## 6. Observability
- Vercel logs + analytics
- Supabase Auth/API/Postgres logs
- Optional: add Sentry for runtime exception tracking

## 7. Build Gate
Only release when all pass:
```bash
npm run type-check
npm run build
npm run lint
```
