# The database behind the forms

| Where the site runs | Where entries go |
| --- | --- |
| This computer | SQLite file `data/meridian.db` (never committed) |
| Netlify | Supabase tables `enquiries` and `subscribers` |

Until Supabase is connected, or if it does not answer, the live forms use Netlify Forms, so nothing is lost.

## Connect the live site

1. Create a free project at supabase.com. Choose the region closest to your visitors.
2. In the project, open **SQL Editor**, paste all of `schema.sql` and press **Run**.
3. Copy the project URL, and a **secret** key (`sb_secret_…`) from **Settings > API Keys**. Not the publishable key.
4. In Netlify, open **Project configuration > Environment variables** and add `SUPABASE_URL` and `SUPABASE_SECRET_KEY`. Mark the key as secret.
5. In Netlify, open **Deploys** and choose **Trigger deploy**.
6. Send a test message from the live contact page. It appears in Supabase under **Table Editor > enquiries**.

The secret key opens the whole database: never put it in the code, a message or a screenshot.
Supabase pauses free projects that are not used for a while; open the project there to wake it.
