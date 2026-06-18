// ============================================================
// App.jsx — Haroon Text Analyzer
// All logic unchanged. Only className tokens updated to match
// the new premium black / white / red design system.
// ============================================================

import { useState, useEffect, useRef, useCallback } from 'react'
import './App.css'

// ── Inline SVG icons (zero dependencies) ─────────────────────
const Icon = ({ name }) => {
  const icons = {
    hash: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/>
        <line x1="10" y1="3" x2="8" y2="21"/><line x1="16" y1="3" x2="14" y2="21"/>
      </svg>
    ),
    letter: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/>
        <line x1="12" y1="4" x2="12" y2="20"/>
      </svg>
    ),
    word: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
        <polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/>
        <line x1="16" y1="17" x2="8" y2="17"/>
      </svg>
    ),
    uppercase: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 20l4-16 4 16"/><path d="M5.6 14h4.8"/>
        <path d="M14 20l4-16 4 16"/><path d="M15.6 14h4.8"/>
      </svg>
    ),
    lowercase: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="15" r="4"/><path d="M15 11v8"/>
      </svg>
    ),
    capitalize: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 20h3"/><path d="M5.5 20L9 4l3.5 16"/><path d="M6.9 15h4.2"/>
        <path d="M16 20h2"/><path d="M17 8v12"/><path d="M15 10a3 3 0 1 1 0-4"/>
      </svg>
    ),
    spaces: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 3H3"/><path d="M21 21H3"/><path d="M12 12H3"/>
        <path d="M21 12h-4"/><path d="M9 12l-3-3 3-3"/>
      </svg>
    ),
    copy: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="9" y="9" width="13" height="13" rx="2"/>
        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
      </svg>
    ),
    clear: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="3 6 5 6 21 6"/>
        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
        <path d="M10 11v6"/><path d="M14 11v6"/>
      </svg>
    ),
    check: (
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12"/>
      </svg>
    ),
    warn: (
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/>
        <line x1="12" y1="16" x2="12.01" y2="16"/>
      </svg>
    ),
    text: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 7V4h16v3"/><path d="M9 20h6"/><path d="M12 4v16"/>
      </svg>
    ),
  }
  return icons[name] || null
}

// ── Main App Component ────────────────────────────────────────
function App() {
  const [text, setText]   = useState('')
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' })
  const toastTimer        = useRef(null)

  // ── Live statistics ──────────────────────────────────────────
  const charCount   = text.length
  const letterCount = (text.match(/[a-zA-Z]/g) || []).length
  const wordCount   = text.trim() === '' ? 0 : text.trim().split(/\s+/).length

  // ── Toast helper ─────────────────────────────────────────────
  const showToast = useCallback((message, type = 'success') => {
    clearTimeout(toastTimer.current)
    setToast({ visible: true, message, type })
    toastTimer.current = setTimeout(
      () => setToast(t => ({ ...t, visible: false })),
      2200
    )
  }, [])

  useEffect(() => () => clearTimeout(toastTimer.current), [])

  // ── Analysis actions ──────────────────────────────────────────
  const handleCharCount   = () => showToast(`Total characters: ${charCount}`)
  const handleLetterCount = () => showToast(`Total letters: ${letterCount}`)
  const handleWordCount   = () => showToast(`Total words: ${wordCount}`)

  // ── Transform actions ─────────────────────────────────────────
  const handleUppercase = () => {
    if (!text.trim()) { showToast('No text to transform', 'warn'); return }
    setText(text.toUpperCase())
    showToast('Converted to UPPERCASE')
  }

  const handleLowercase = () => {
    if (!text.trim()) { showToast('No text to transform', 'warn'); return }
    setText(text.toLowerCase())
    showToast('Converted to lowercase')
  }

  const handleCapitalize = () => {
    if (!text.trim()) { showToast('No text to transform', 'warn'); return }
    setText(text.replace(/\b([a-zA-Z])/g, c => c.toUpperCase()))
    showToast('Each word capitalized')
  }

  // ── Remove Extra Spaces (robust regex) ───────────────────────
  // \s+ catches spaces, tabs, newlines, carriage returns — all collapsed to one space
  const handleRemoveSpaces = () => {
    if (!text.trim()) { showToast('No text to clean', 'warn'); return }
    setText(text.replace(/\s+/g, ' ').trim())
    showToast('Extra spaces removed')
  }

  const handleCopy = async () => {
    if (!text.trim()) { showToast('Nothing to copy', 'warn'); return }
    try {
      await navigator.clipboard.writeText(text)
      showToast('Copied to clipboard!')
    } catch {
      const el = document.createElement('textarea')
      el.value = text
      el.style.cssText = 'position:fixed;opacity:0;pointer-events:none'
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      document.body.removeChild(el)
      showToast('Copied to clipboard!')
    }
  }

  const handleClear = () => {
    if (!text) return
    setText('')
    showToast('Text cleared')
  }

  // ── Render ────────────────────────────────────────────────────
  return (
    <div className="app-root">
      <div className="app-card">

        {/* ── Header ── */}
        <header className="app-header">
          <div className="app-header-accent" aria-hidden="true" />
          <div className="app-logo" aria-hidden="true">
            <Icon name="text" />
          </div>
          <h1 className="app-title">Haroon Text Analyzer</h1>
          <p className="app-subtitle">Analyze, transform and manage your text instantly.</p>
        </header>

        {/* ── Body ── */}
        <div className="app-body">

          {/* Textarea */}
          <div className="field-wrap">
            <textarea
              className="ta-textarea"
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder="Enter or paste your text here…"
              aria-label="Text input area"
              spellCheck={false}
            />
            <span className="ta-char-hint" aria-live="polite">
              {charCount.toLocaleString()} char{charCount !== 1 ? 's' : ''}
            </span>
          </div>

          {/* Analysis buttons */}
          <section className="btn-section" aria-labelledby="lbl-analysis">
            <p className="section-label" id="lbl-analysis">Analysis</p>
            <div className="btn-grid">
              <button className="ta-btn" onClick={handleCharCount}>
                <Icon name="hash" /> Count Characters
              </button>
              <button className="ta-btn" onClick={handleLetterCount}>
                <Icon name="letter" /> Count Letters
              </button>
              <button className="ta-btn" onClick={handleWordCount}>
                <Icon name="word" /> Count Words
              </button>
            </div>
          </section>

          {/* Transform buttons */}
          <section className="btn-section" aria-labelledby="lbl-transform">
            <p className="section-label" id="lbl-transform">Transform</p>
            <div className="btn-grid">
              <button className="ta-btn" onClick={handleUppercase}>
                <Icon name="uppercase" /> Uppercase
              </button>
              <button className="ta-btn" onClick={handleLowercase}>
                <Icon name="lowercase" /> Lowercase
              </button>
              <button className="ta-btn" onClick={handleCapitalize}>
                <Icon name="capitalize" /> Capitalize Words
              </button>
              <button className="ta-btn" onClick={handleRemoveSpaces}>
                <Icon name="spaces" /> Remove Extra Spaces
              </button>
              <button className="ta-btn" onClick={handleCopy}>
                <Icon name="copy" /> Copy Text
              </button>
              <button className="ta-btn ta-btn--danger" onClick={handleClear}>
                <Icon name="clear" /> Clear Text
              </button>
            </div>
          </section>

          {/* Statistics */}
          <section className="stats-section" aria-labelledby="lbl-stats">
            <p className="section-label" id="lbl-stats">Live Statistics</p>
            <div className="stats-grid">
              <div className="stat-card stat-card--dark">
                <span className="stat-label">Total Characters</span>
                <span className="stat-value">{charCount.toLocaleString()}</span>
                <span className="stat-tag">Aa</span>
              </div>
              <div className="stat-card stat-card--light">
                <span className="stat-label">Letters Only</span>
                <span className="stat-value stat-value--red">{letterCount.toLocaleString()}</span>
                <span className="stat-tag stat-tag--red">Az</span>
              </div>
              <div className="stat-card stat-card--dark stat-card--red-border">
                <span className="stat-label">Total Words</span>
                <span className="stat-value">{wordCount.toLocaleString()}</span>
                <span className="stat-tag">¶</span>
              </div>
            </div>
          </section>

          {/* Preview */}
          <section className="preview-section" aria-labelledby="lbl-preview">
            <p className="section-label" id="lbl-preview">Preview</p>
            {text.trim() === '' ? (
              <div className="preview-empty" role="status">
                <span className="preview-empty-icon" aria-hidden="true">—</span>
                <p className="preview-empty-text">Nothing to preview</p>
                <p className="preview-empty-hint">Start typing above to see your text here.</p>
              </div>
            ) : (
              <div className="preview-box" role="region" aria-label="Text preview">
                {text}
              </div>
            )}
          </section>

        </div>
      </div>

      {/* Toast */}
      <div
        className={`ta-toast ta-toast--${toast.type}${toast.visible ? ' ta-toast--show' : ''}`}
        role="status"
        aria-live="polite"
      >
        <span className="ta-toast-icon">
          <Icon name={toast.type === 'warn' ? 'warn' : 'check'} />
        </span>
        {toast.message}
      </div>
    </div>
  )
}

export default App
