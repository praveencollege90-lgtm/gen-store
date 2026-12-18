# Putting the store online for free

| Part | Service | Settings in this repository |
|---|---|---|
| React site | [Vercel](https://vercel.com) Hobby | `frontend/vercel.json` |
| API | [Render](https://render.com) free web service | `render.yaml` |
| Database | [TiDB Cloud](https://tidbcloud.com) Starter, MySQL-compatible | `backend/.env.production` (you create it) |

Good for a demo or a college project. Keep in mind:

- Render's free service sleeps after 15 minutes without visitors. The next visit waits about a minute while it wakes up.
- Vercel's free plan is for personal, non-commercial use.
- Payments are simulated, and anyone can log in with the demo customer account (its password is in the README).

## 1. GitHub

Create an empty repository on GitHub, then push the project (put your own address in the first command):

```powershell
git remote add origin https://github.com/YOUR-NAME/rangar-store.git
```

```powershell
git push -u origin master
```

## 2. Database

1. On TiDB Cloud, create a free **Starter** instance. Choose the Singapore region if it's offered, as the API runs there too.
2. Press **Connect**, keep the **Public** endpoint, and generate a password. Note the host, user name (it has a prefix, such as `abc123.root`) and password.
3. From `backend/`, copy the settings file:

   ```powershell
   Copy-Item .env.production.example .env.production
   ```

4. Fill in `DB_HOST`, `DB_USER`, `DB_PASS`, and an `ADMIN_PASSWORD` of at least 10 characters. Git ignores this file, so it stays on your computer.
5. Create the tables and load the dummy data:

   ```powershell
   npm run db:setup:live
   ```

Running it again changes nothing once the store has data.

## 3. API

1. On Render, choose **New → Blueprint** and pick the repository. Render reads `render.yaml`.
2. Fill in what it asks for:
   - `DB_HOST`, `DB_USER`, `DB_PASS`: the same as in step 2
   - `FRONTEND_URL`: `http://localhost:3000` for now
3. When it has deployed, open its address (such as `https://rangar-store-api.onrender.com`). It should show `"ok":true`.

`JWT_SECRET` is made up by Render. The admin password isn't needed here.

## 4. Site

1. On Vercel, choose **Add New → Project** and import the repository.
2. Set **Root Directory** to `frontend`. `vercel.json` covers the other build settings.
3. Add the environment variable `VITE_API_BASEURL` with your Render address, then deploy. Without it the build stops with a message.

The address is built into the site, so redeploy if you change it.

## 5. Connect the two

On Render, open **Environment** and set `FRONTEND_URL` to your Vercel address, such as `https://rangar-store.vercel.app`. Until then the browser blocks the site's API calls. To allow several addresses, separate them with commas.

Then check that the site works: open a product page and refresh it, log in, place an order, and look at it in `/admin`.

After this, every push to `master` updates both the site and the API.

## If something goes wrong

| What you see | Likely cause |
|---|---|
| "Can't reach the store right now" | The API is still waking up (wait a minute and retry), or `FRONTEND_URL` doesn't match the site's address |
| The site loads but products don't, with a 500 error | Wrong `DB_*` values on Render; its logs show the reason |
| `db:setup:live` fails to connect | Missing user name prefix, or TiDB Cloud isn't allowing your IP address |
| Vercel stops with "Set VITE_API_BASEURL" | Add the variable in the project settings and redeploy |
