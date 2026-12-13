# Admin portal, content files and the AI assistant

The site reads all of its content (profile, projects, career timeline,
certificates, "currently learning" topics, photos and the resume) from JSON
files and uploads at request time. The admin portal edits those files, so a
change shows on the live site straight away: no rebuild, no redeploy, no
database.

## How content is stored

| Where | What |
|---|---|
| `content/seed/*.json` | Committed defaults. Used until the first save from the admin portal. |
| `$DATA_DIR/*.json` | Live content written by the admin portal. |
| `$DATA_DIR/uploads/` | Uploaded images and the uploaded `resume.pdf`. |
| `$DATA_DIR/backups/` | The previous versions of each file, kept automatically on every save. |

`DATA_DIR` defaults to `./data` inside the project (gitignored). In production
set it to a folder **outside the git checkout**, for example
`/var/lib/portfolio-data`, so `git pull` or a fresh clone can never overwrite
what you edited in the portal. Back that folder up (a nightly `tar` or `rsync`
to another machine or S3 is enough); it is the only copy of your live content.

Writes are atomic (write to a temp file, then rename), so a crash mid-save
cannot leave a half-written file.

## Environment variables

Copy `.env.example` to `.env.local` for development, or set the variables in
the server environment (pm2 ecosystem file, systemd unit, or Hostinger's
environment settings) in production. Never commit real values.

| Variable | Required | Purpose |
|---|---|---|
| `ADMIN_USERNAME` | yes | Login name for the portal. |
| `ADMIN_PASSWORD_HASH` | yes* | scrypt hash of the password. Generate with `npm run admin:hash-password`. |
| `ADMIN_PASSWORD` | no | Plain-text fallback if you don't set a hash. The hash is preferred. |
| `ADMIN_SESSION_SECRET` | yes | 32+ random characters that sign the login cookie (`openssl rand -base64 48`). |
| `ADMIN_HOST` | no | e.g. `admin.example.com`. When set, the portal only answers on that host and `/admin` returns 404 on the main domain. |
| `PUBLIC_SITE_URL` | no | Address of the public site, used for the "View site" link in the portal. |
| `DATA_DIR` | recommended | Folder for live content, uploads and backups (see above). |
| `ANTHROPIC_API_KEY` | no | Turns on free-text questions in the "Ask about me" chat. Without it the chat only offers its suggested questions. |
| `CHAT_LIMIT_PER_IP` | no | Questions per visitor per 10 minutes (default 20). |
| `CHAT_DAILY_LIMIT` | no | Questions per day across all visitors (default 300). |
| `CLIENT_IP_HEADER` | no | Header your proxy sets to the visitor's real address (default `x-real-ip`). Set it to `cf-connecting-ip` if Cloudflare sits in front. |

The portal is disabled (login returns an error) until `ADMIN_USERNAME`, a
password and a 32+ character `ADMIN_SESSION_SECRET` are all set.

## Setting the password

```bash
npm run admin:hash-password
```

It asks for the password without echoing it and prints a line like
`ADMIN_PASSWORD_HASH=scrypt:...`. Put that line in the server environment.
The password itself is never stored anywhere.

## Security notes

- The session is an httpOnly, SameSite=Strict cookie signed with
  `ADMIN_SESSION_SECRET`, valid for 12 hours. In production it is marked
  `Secure`, so **the admin site must be served over HTTPS**.
- Login attempts are slowed and locked out for a while after 5 failures from
  the same address. The address comes from the `X-Real-IP` header that your
  reverse proxy sets (see the nginx example), never from the visitor's own
  `X-Forwarded-For`, so it can't be faked to dodge the lockout or the chat
  limits. Keep the app listening on 127.0.0.1 so nobody can reach it without
  going through the proxy.
- Next's image optimizer has no remote hosts allowed, so the server never
  fetches images from other sites. Uploaded and linked images are shown as
  they are.
- Every admin write checks that the request's `Origin` matches the host.
- Uploads are limited to images (JPG, PNG, WebP, GIF, up to 5 MB) and PDF
  resumes (up to 10 MB), checked by their first bytes, not the file name.
- Links saved in the portal must be `http(s)`, `mailto:` or a site path.

## Running it

For the Docker setup on the shared Hostinger VPS, follow
[deploy-vps.md](deploy-vps.md). The steps below are for a plain Node server.


```bash
npm install
npm run build
npm run start -- -H 127.0.0.1   # port 3000, reachable only through nginx
```

With pm2: `pm2 start npm --name portfolio -- start -- -H 127.0.0.1`, then `pm2 save`.
Restart after changing environment variables.

## Pointing admin.<your-domain> at it

This step is done on your DNS provider and server; nothing in the repo does it.

1. **DNS:** add an `A` record for `admin` pointing at the same server IP as the
   main site (or a `CNAME` to the main domain).
2. **Reverse proxy:** route both hosts to the same Next.js process. With nginx:

   ```nginx
   server {
     server_name example.com www.example.com admin.example.com;
     client_max_body_size 12m;          # room for photo and resume uploads

     location / {
       proxy_pass http://127.0.0.1:3000;
       proxy_set_header Host $host;
       proxy_set_header X-Forwarded-Host $host;
       proxy_set_header X-Real-IP $remote_addr;   # used for login and chat limits
       proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
       proxy_set_header X-Forwarded-Proto $scheme;
     }
   }
   ```

3. **HTTPS:** `sudo certbot --nginx -d example.com -d www.example.com -d admin.example.com`.
4. Set `ADMIN_HOST=admin.example.com` and `PUBLIC_SITE_URL=https://example.com`,
   then restart the app.

Visiting `https://admin.example.com` then redirects to the portal's login.
If you skip `ADMIN_HOST`, the portal lives at `https://example.com/admin`.

## The "Ask about me" chat

- Without `ANTHROPIC_API_KEY`, the chat widget shows suggested questions with
  fixed answers and no free-text box. Nothing is sent anywhere.
- With a key, visitors can type questions. `POST /api/chat` sends the
  question, the last few turns, and your portfolio content (the same JSON the
  site shows, plus the resume PDF if it is under 4 MB) to the Anthropic API.
  The model is told to answer only from that content and to point to the
  contact page otherwise.
- The content block is marked for prompt caching, so repeat questions within a
  few minutes reuse it at a lower price.
- Cost control: per-visitor and daily caps (above), questions capped at 600
  characters, the last 12 turns only. The caps are kept in memory and reset
  when the app restarts. Also set a monthly spend limit in the Anthropic
  Console.
- The key is only read on the server. It never reaches the browser and is not
  editable from the portal.
