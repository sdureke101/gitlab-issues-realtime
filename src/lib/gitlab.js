export const fetchIssues = async () => {
  const apiUrl = process.env.GITLAB_API_URL
  const projectId = process.env.GITLAB_PROJECT_ID
  const token = process.env.GITLAB_API_TOKEN

  if (!apiUrl || !projectId || !token) {
    throw new Error('Missing GitLab environment variables.')
  }

  const url = `${apiUrl}/projects/${encodeURIComponent(projectId)}/issues`

  const response = await fetch(url, {
    headers: {
      'PRIVATE-TOKEN': token
    }
  })

  if (!response.ok) {
    const text = await response.text()
    throw new Error(`GitLab API error ${response.status}: ${text}`)
  }

  const issues = await response.json()

  return issues
}