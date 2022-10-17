# GitLab Issues Realtime

A Node.js web application that lists a GitLab project's issues and updates every connected browser **in real time** when issues change. It uses the GitLab REST API, GitLab webhooks and WebSockets, and is deployed to a Linux server behind Nginx.

## How it works

1. The server fetches the project's issues from the **GitLab REST API** and renders the issues page.
2. GitLab sends **webhook** events to `POST /webhook` whenever an issue is created, updated or closed. The server checks the webhook secret.
3. The server pushes each change to all connected clients over **WebSockets**, so the page updates without reloading.

## Tech stack

Node.js, Express, WebSockets, GitLab REST API & webhooks, Nginx (reverse proxy), PM2

## Setup

Requirements: Node.js 18+ and npm.

```bash
npm install
cp .env.example .env    # then fill in the values
npm run dev             # development
npm start               # production
```

Environment variables (see `.env.example`):

- `GITLAB_API_URL`: e.g. `https://gitlab.com/api/v4`
- `GITLAB_PROJECT_ID`: a numeric project ID or a full path such as `your-group/your-project`
- `GITLAB_API_TOKEN`: an access token with read access to the project
- `WEBHOOK_SECRET`: must match the secret configured on the GitLab webhook
- `PORT`

## Webhook setup

In the GitLab project, go to **Settings → Webhooks** and:

1. Set the URL to `https://<your-domain>/webhook`
2. Set the secret token to the same value as `WEBHOOK_SECRET`
3. Enable **Issue events** and save

## Deployment

An example Nginx configuration is in `deploy/nginx/`. In production:

- Nginx acts as a reverse proxy and forwards WebSocket upgrades to the Node app
- PM2 keeps the Node process running and restarts it on failure

If live updates don't arrive, check that the app is reachable, that Nginx forwards `/webhook`, that `WEBHOOK_SECRET` matches GitLab exactly, and that PM2 was restarted after changing environment variables.
