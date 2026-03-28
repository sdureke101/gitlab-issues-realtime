const escapeHtml = (value = '') => String(value)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#39;')

export const renderHomePage = (issues = []) => {
  const issueItems = issues.length > 0
    ? issues.map((issue) => `
      <li class="issue-card">
        <h2>${escapeHtml(issue.title)}</h2>
        <p><strong>State:</strong> ${escapeHtml(issue.state)}</p>
        <p><strong>Author:</strong> ${escapeHtml(issue.author?.name || 'Unknown')}</p>
        <p><strong>Description:</strong> ${escapeHtml(issue.description || 'No description')}</p>
      </li>
    `).join('')
    : '<li class="issue-card"><h2>No issues found</h2></li>'

  return `
    <!doctype html>
    <html lang="en">
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>GitLab Issues Live</title>
        <link rel="stylesheet" href="/css/style.css">
      </head>
      <body>
        <main class="container">
          <header>
            <h1>GitLab Issues Live</h1>
            <p>Live updates from GitLab webhooks and WebSockets</p>
          </header>

          <section>
            <h2>Issues</h2>
            <ul id="issues" class="issue-list">
              ${issueItems}
            </ul>
          </section>

          <section>
            <h2>Live Events</h2>
            <ul id="events" class="event-list"></ul>
          </section>
        </main>

        <script type="module" src="/js/main.js"></script>
      </body>
    </html>
  `
}
