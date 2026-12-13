# Deploying to the Hostinger VPS

The portfolio runs as one Docker container next to the other apps on the VPS.
It has no nginx of its own: the server's shared edge nginx (CareCall's
`carecall-nginx-1`, which owns ports 80/443 and the certificates) reaches it
over a private Docker network, `portfolio-edge`. Nothing is published on the
host, so only nginx can reach the app.

| On the server | What |
|---|---|
| `/opt/portfolio/compose.yml` | copy of `deploy/compose.yml` |
| `/opt/portfolio/portfolio.env` | secrets and settings (never in git) |
| `/opt/portfolio/data/` | live content, uploads and backups (back this up) |
| `/opt/edge/sites/portfolio.conf` | nginx blocks for jalaj.online and admin.jalaj.online |

The image is built by GitHub Actions (`.github/workflows/docker.yml`) on every
push to `main` and pushed to `ghcr.io/nijks777/portfolio`. The server only
pulls it.

## One-time setup

### 0. Build the image

Merge the pull request that adds this file. The **Docker image** workflow on
GitHub then builds and pushes `ghcr.io/nijks777/portfolio:latest`. Wait for it
to go green in the repository's Actions tab.

### 1. Folders and settings

SSH into the server as you normally do, then:

```bash
sudo mkdir -p /opt/portfolio/data
sudo chown "$USER" /opt/portfolio
sudo chown 1001:1001 /opt/portfolio/data   # the app runs as user 1001 inside the container
cd /opt/portfolio
curl -fsSL https://raw.githubusercontent.com/nijks777/portfolio/main/deploy/compose.yml -o compose.yml
curl -fsSL https://raw.githubusercontent.com/nijks777/portfolio/main/deploy/portfolio.env.example -o portfolio.env
chmod 600 portfolio.env

# Random session secret, written straight into the file and never shown.
sed -i "s|^ADMIN_SESSION_SECRET=.*|ADMIN_SESSION_SECRET=$(openssl rand -base64 48 | tr -d '\n/+=')|" portfolio.env
```

### 2. Private network to the edge nginx

```bash
docker network create portfolio-edge
docker network connect portfolio-edge carecall-nginx-1
```

The `connect` lasts until CareCall's nginx container is recreated. To make it
permanent, add `portfolio-edge` to that container in the CareCall repository's
`docker-compose.prod.yml`:

```yaml
  nginx:
    networks: [default, livekit, hirevoice-edge, portfolio-edge]
# ...
networks:
  portfolio-edge:
    external: true
```

### 3. Start the app

```bash
cd /opt/portfolio
docker compose pull
docker compose up -d
docker compose ps        # portfolio-web should become "healthy"
```

If `pull` says unauthorized, either run `docker login ghcr.io` with a GitHub
token that can read packages, or make the `portfolio` package public in its
GitHub package settings (the repository is already public).

### 4. Admin password and AI key

You do this step yourself; no one else should see the password.

```bash
cd /opt/portfolio
docker compose run --rm portfolio-web node scripts/hash-password.mjs
```

Type the password when asked (it isn't shown). Copy the line it prints,
`ADMIN_PASSWORD_HASH=scrypt:...`, then open the settings file:

```bash
nano portfolio.env
```

- Replace the empty `ADMIN_PASSWORD_HASH=` line with the line you copied.
- Optional: put your Anthropic key after `ANTHROPIC_API_KEY=`.
- Save with Ctrl+O, Enter, then Ctrl+X.

Apply the new settings (a plain `restart` does not re-read the file):

```bash
docker compose up -d --force-recreate
```

### 5. nginx, first over plain HTTP

```bash
sudo curl -fsSL https://raw.githubusercontent.com/nijks777/portfolio/main/deploy/nginx/portfolio.http.conf -o /opt/edge/sites/portfolio.conf
docker exec carecall-nginx-1 nginx -t && docker exec carecall-nginx-1 nginx -s reload
```

`nginx -t` must say the configuration is ok before the reload; if it doesn't,
remove `/opt/edge/sites/portfolio.conf` and nothing else changes.

### 6. Point the domain

Point `jalaj.online` and `admin.jalaj.online` at the server's IPv4 address
(`A` records), keeping the existing `www` CNAME, TXT and MX records. Wait until

```bash
getent hosts jalaj.online admin.jalaj.online
```

shows the server's address for both.

### 7. HTTPS certificate

This uses CareCall's certbot volumes, so the existing renewal job also renews
this certificate.

```bash
docker volume ls | grep -E 'carecall_(letsencrypt|acme)'   # both should be listed
docker run --rm -it \
  -v carecall_letsencrypt:/etc/letsencrypt \
  -v carecall_acme:/var/www/acme \
  certbot/certbot:v4.2.0 certonly --webroot -w /var/www/acme \
  --cert-name jalaj.online \
  -d jalaj.online -d www.jalaj.online -d admin.jalaj.online
```

If certbot asks for an email and to accept Let's Encrypt's terms, that is
yours to answer.

### 8. nginx with HTTPS

```bash
sudo curl -fsSL https://raw.githubusercontent.com/nijks777/portfolio/main/deploy/nginx/portfolio.conf -o /opt/edge/sites/portfolio.conf
docker exec carecall-nginx-1 nginx -t && docker exec carecall-nginx-1 nginx -s reload
```

Then open https://jalaj.online and https://admin.jalaj.online. The admin login
only works over HTTPS, because its cookie is marked Secure.

### 9. Certificate renewals

CareCall's certbot renews every certificate in its volume, and nginx picks up
renewed ones when it reloads. To make sure that happens even when CareCall
isn't redeployed, add a weekly reload (`crontab -e`):

```
0 4 * * 1 docker exec carecall-nginx-1 nginx -s reload
```

## Updating

After a new image is built from `main`:

```bash
cd /opt/portfolio && docker compose pull && docker compose up -d
```

Content in `/opt/portfolio/data` is never touched by an update.

## Backups

```bash
tar czf ~/portfolio-data-$(date +%F).tgz -C /opt/portfolio data
```

Copy the archive off the server regularly.
