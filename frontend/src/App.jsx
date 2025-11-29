import { useEffect, useState } from 'react'

const API_BASE_URL = 'https://audit-trail-uxm0.onrender.com'

function App() {
  const [content, setContent] = useState('')
  const [versions, setVersions] = useState([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const fetchVersions = async () => {
    try {
      setLoading(true)
      setError('')
      const res = await fetch(`${API_BASE_URL}/versions`)
      const data = await res.json()
      setVersions(data.versions || [])
      if (typeof data.currentContent === 'string') {
        setContent(data.currentContent)
      }
    } catch (err) {
      setError('Failed to load version history')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchVersions()
  }, [])

  const handleSaveVersion = async () => {
    if (saving) return
    try {
      setSaving(true)
      setError('')
      const res = await fetch(`${API_BASE_URL}/save-version`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ content })
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.msg || 'Failed to save version')
      }
      const data = await res.json()
      const newVersion = data.version
      setVersions(prev => [...prev, newVersion])
    } catch (err) {
      setError(err.message || 'Something went wrong')
    } finally {
      setSaving(false)
    }
  }

  const formatTimestamp = iso => {
    if (!iso) return ''
    const date = new Date(iso)
    return date.toLocaleString()
  }

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <h1>Mini Audit Trail Generator</h1>
          <p>Track every change in your text with version history</p>
        </header>

        <main className="main">
          <section className="editor-section">
            <h2>Content Editor</h2>
            <textarea
              className="editor"
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder="Type or paste your text here..."
            />

            <button
              className="save-button"
              onClick={handleSaveVersion}
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save Version'}
            </button>

            {error && <p className="error">{error}</p>}
          </section>

          <section className="history-section">
            <div className="history-header">
              <h2>Version History</h2>
              {loading && <span className="loading">Loading...</span>}
            </div>

            {versions.length === 0 && !loading && (
              <p className="empty">No versions yet. Start by editing and saving.</p>
            )}

            <ul className="version-list">
              {versions
                .slice()
                .reverse()
                .map(version => (
                  <li key={version.id} className="version-card">
                    <div className="version-header">
                      <span className="version-id">ID: {version.id.slice(0, 8)}</span>
                      <span className="version-time">
                        {formatTimestamp(version.timestamp)}
                      </span>
                    </div>

                    <div className="version-body">
                      <div className="version-row">
                        <span className="label">Old length</span>
                        <span className="value">{version.oldLength} words</span>
                      </div>
                      <div className="version-row">
                        <span className="label">New length</span>
                        <span className="value">{version.newLength} words</span>
                      </div>

                      <div className="version-row">
                        <span className="label">Added words</span>
                        <span className="chip-group">
                          {version.addedWords && version.addedWords.length > 0
                            ? version.addedWords.map(word => (
                                <span key={word} className="chip chip-added">
                                  {word}
                                </span>
                              ))
                            : <span className="muted">None</span>}
                        </span>
                      </div>

                      <div className="version-row">
                        <span className="label">Removed words</span>
                        <span className="chip-group">
                          {version.removedWords && version.removedWords.length > 0
                            ? version.removedWords.map(word => (
                                <span key={word} className="chip chip-removed">
                                  {word}
                                </span>
                              ))
                            : <span className="muted">None</span>}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
            </ul>
          </section>
        </main>
      </div>
    </div>
  )
}

export default App
