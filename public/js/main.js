const eventsList = document.querySelector('#events')
const issuesList = document.querySelector('#issues')

const addEvent = (text) => {
  const item = document.createElement('li')
  item.textContent = text
  eventsList.prepend(item)
}

const createIssueMeta = (label, value) => {
  const paragraph = document.createElement('p')
  const strong = document.createElement('strong')

  strong.textContent = `${label}:`
  paragraph.append(strong, ` ${value}`)

  return paragraph
}

const renderIssues = (issues = []) => {
  issuesList.replaceChildren()

  if (issues.length === 0) {
    const emptyItem = document.createElement('li')
    const heading = document.createElement('h2')

    emptyItem.className = 'issue-card'
    heading.textContent = 'No issues found'
    emptyItem.append(heading)
    issuesList.append(emptyItem)

    return
  }

  for (const issue of issues) {
    const item = document.createElement('li')
    const heading = document.createElement('h2')

    item.className = 'issue-card'
    heading.textContent = issue.title
    item.append(heading)
    item.append(createIssueMeta('State', issue.state))
    item.append(createIssueMeta('Author', issue.author?.name || 'Unknown'))
    item.append(createIssueMeta('Description', issue.description || 'No description'))

    issuesList.append(item)
  }
}

const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
const socket = new WebSocket(`${protocol}//${window.location.host}`)

socket.addEventListener('open', () => {
  addEvent('Connected to live updates.')
})

socket.addEventListener('message', (event) => {
  const data = JSON.parse(event.data)

  if (data.type === 'connected') {
    addEvent(data.message)
    return
  }

  if (data.type === 'issuesUpdated') {
    renderIssues(data.issues)
    addEvent(data.summary || `Webhook event received: ${data.event}`)
    return
  }

  if (data.type === 'webhook') {
    addEvent(data.summary || `Webhook event received: ${data.event}`)
  }
})

socket.addEventListener('close', () => {
  addEvent('Connection closed.')
})

socket.addEventListener('error', () => {
  addEvent('WebSocket error occurred.')
})
