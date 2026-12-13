# Stage 5 Study Desk

Folders: `public/` (app), `netlify/functions/` (API), `schema.sql`, `seed.sql`.

## Set up
1. Create a free Postgres database at neon.tech. In its SQL Editor run `schema.sql`, then `seed.sql`.
2. Push this folder to GitHub and import it in Netlify (or run `npm i && npx netlify-cli deploy --prod`). Drag-and-drop deploy will not build the function.
3. In Netlify, add environment variables, then redeploy:
   - `DATABASE_URL`: Neon connection string
   - `STUDENT_PASSWORD`, `PARENT_PASSWORD`, `ADMIN_PASSWORD`: long and all different
4. Open the site and sign in with any of the three passwords.

Content is edited in "Manage content" (admin), with no redeploy needed. Maths can use `$...$`.

## Test checklist
- Wrong password is refused; parent and admin screens need their own password.
- Start a set, leave halfway, then Continue on another device.
- `2.4` and `12/5` are both accepted.
- A wrong answer allows one retry, then shows the solution.
- Summary counts match your answers; parent ticks appear on the student home.

## Limits of this version
- Only Linear equations (10 questions) has content. Other subtopics are empty shells; check topics against the NESA syllabus for your school.
- One student; shared-password sign-in without rate limiting.
- Not included: AI tutor, matching and drawn diagram/graph questions, image upload, trend charts, adding new videos automatically.
- Not yet run against a live database or deployed.
