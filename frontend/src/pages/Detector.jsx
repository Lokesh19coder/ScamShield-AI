import { useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  BriefcaseBusiness,
  Check,
  CheckCircle2,
  CircleHelp,
  ClipboardCheck,
  CircleAlert,
  FileText,
  Globe2,
  LoaderCircle,
  LockKeyhole,
  ScanSearch,
  ShieldCheck,
  Trash2,
} from 'lucide-react'
import './Detector.css'

// VITE_ variables are embedded in the browser bundle, so store only public
// configuration here (the API base URL, never an API key or secret).
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '')
const ANALYZE_API_URL = `${API_BASE_URL}/api/analyze`
const RISK_LEVELS = ['Low Risk', 'Medium Risk', 'High Risk']

function isAnalysisResponse(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  if (!Number.isInteger(value.risk_score) || value.risk_score < 0 || value.risk_score > 100) return false
  if (!RISK_LEVELS.includes(value.risk_level)) return false
  const expectedRiskLevel = value.risk_score >= 60
    ? 'High Risk'
    : value.risk_score >= 30 ? 'Medium Risk' : 'Low Risk'
  if (value.risk_level !== expectedRiskLevel) return false
  if (typeof value.explanation !== 'string' || !Array.isArray(value.recommendations)) return false
  if (!value.recommendations.every((item) => typeof item === 'string')) return false
  if (!Array.isArray(value.detected_indicators)) return false

  return value.detected_indicators.every((indicator) => (
    indicator &&
    typeof indicator.name === 'string' &&
    typeof indicator.explanation === 'string' &&
    Number.isInteger(indicator.points) &&
    indicator.points >= 0 &&
    indicator.points <= 100
  ))
}

const inputTypes = [
  {
    id: 'message',
    label: 'Suspicious Message',
    icon: FileText,
    placeholder: 'Paste a suspicious text message, email, or chat message here...',
  },
  {
    id: 'url',
    label: 'Website URL',
    icon: Globe2,
    placeholder: 'Paste the website URL you want to review...',
  },
  {
    id: 'job',
    label: 'Job Offer',
    icon: BriefcaseBusiness,
    placeholder: 'Paste the job offer or recruitment message here...',
  },
]

function Detector() {
  const [inputType, setInputType] = useState('message')
  const [content, setContent] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [validationMessage, setValidationMessage] = useState('')
  const [analysisResult, setAnalysisResult] = useState(null)
  const [apiError, setApiError] = useState('')

  const selectedType = inputTypes.find((type) => type.id === inputType)

  async function handleAnalyze(event) {
    event.preventDefault()
    if (isLoading) return

    if (!content.trim()) {
      setValidationMessage('Add some content before starting the analysis.')
      return
    }

    setValidationMessage('')
    setApiError('')
    setAnalysisResult(null)
    setIsLoading(true)

    try {
      const response = await fetch(ANALYZE_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content_type: inputType, content: content.trim() }),
      })

      const responseBody = await response.json().catch(() => null)
      if (!response.ok) {
        const detail = responseBody?.detail
        const message = Array.isArray(detail)
          ? detail.map((item) => item.msg).filter(Boolean).join(' ')
          : typeof detail === 'string' ? detail : 'The API could not process this content.'
        throw new Error(message)
      }

      if (!isAnalysisResponse(responseBody)) {
        throw new Error('The API returned an unexpected response. Please try again or contact support.')
      }

      setAnalysisResult(responseBody)
    } catch (error) {
      setApiError(error instanceof TypeError
        ? `Could not reach the ScamShield API at ${API_BASE_URL}. Check that the backend is running.`
        : error.message || 'The analysis request failed. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  function handleClear() {
    setContent('')
    setValidationMessage('')
    setApiError('')
    setAnalysisResult(null)
  }

  return (
    <main className="detector-page">
      <section className="detector-hero" aria-labelledby="detector-page-title">
        <div className="detector-container">
          <div className="detector-page-kicker"><span /> SCAMSHIELD ANALYSIS TOOL</div>
          <h1 id="detector-page-title">Scam <span>Detector</span></h1>
          <p>Review suspicious messages, websites, or job offers with a preliminary rule-based assessment. Results are signals to consider, not a definitive finding.</p>
          <span className="demo-mode-badge"><span className="demo-mode-dot" /> RULE-BASED BETA</span>
        </div>
      </section>

      <div className="detector-container detector-content">
        <section className="detector-form-card" aria-labelledby="detector-form-title">
          <div className="detector-card-heading">
            <span className="detector-heading-icon"><ScanSearch size={21} /></span>
            <div>
              <h2 id="detector-form-title">What would you like to review?</h2>
              <p>Choose a content type, then add the details below.</p>
            </div>
            <span className="demo-corner-label">PRELIMINARY CHECK</span>
          </div>

          <div className="input-type-selector" role="group" aria-label="Suspicious content type">
            {inputTypes.map(({ id, label, icon: Icon }) => (
              <button
                className={`input-type-option${inputType === id ? ' is-selected' : ''}`}
                key={id}
                type="button"
                aria-pressed={inputType === id}
                onClick={() => {
                  setInputType(id)
                  setValidationMessage('')
                  setApiError('')
                  setAnalysisResult(null)
                }}
              >
                <Icon size={17} strokeWidth={1.8} />
                <span>{label}</span>
                {inputType === id && <Check className="type-check" size={15} aria-hidden="true" />}
              </button>
            ))}
          </div>

          <form onSubmit={handleAnalyze} noValidate>
            <div className="detector-input-label-row">
              <label htmlFor="detector-content">Suspicious content</label>
              <span>Required</span>
            </div>
            <textarea
              id="detector-content"
              className={validationMessage ? 'has-error' : ''}
              value={content}
              onChange={(event) => {
                setContent(event.target.value)
                if (validationMessage) setValidationMessage('')
              }}
              placeholder={selectedType.placeholder}
              maxLength={5000}
              rows={8}
              aria-describedby="content-hint content-counter detector-validation"
              aria-invalid={Boolean(validationMessage)}
            />
            <div className="detector-input-meta">
              <span id="content-hint">Avoid sharing personal or sensitive information.</span>
              <span id="content-counter" aria-live="polite">{content.length.toLocaleString()} / 5,000</span>
            </div>
            <div className="detector-validation" id="detector-validation" role="alert">
              {validationMessage && <><AlertTriangle size={15} /> {validationMessage}</>}
            </div>
            <div className="detector-form-actions">
              <button className="clear-button" type="button" onClick={handleClear} disabled={!content && !validationMessage}>
                <Trash2 size={15} /> Clear
              </button>
              <button className="button button-primary analyze-button" type="submit" disabled={isLoading}>
                {isLoading ? <><LoaderCircle className="loading-spinner" size={17} /> Analyzing...</> : <>Analyze Content <ArrowRight size={17} /></>}
              </button>
            </div>
          </form>

          {apiError && <div className="detector-api-error" role="alert"><CircleAlert size={17} /><span>{apiError}</span></div>}

          <div className="detector-safety-notice" role="note">
            <span className="safety-icon"><LockKeyhole size={17} /></span>
            <div><strong>Protect your sensitive information</strong><p>Never enter passwords, one-time passwords (OTPs), PINs, or banking credentials.</p></div>
          </div>
        </section>

        <section className="detector-result-card" aria-labelledby="demo-result-title" aria-live="polite">
          <div className="result-card-top">
            <div className="result-icon"><ShieldCheck size={20} /></div>
            <span className="demo-result-badge">RULE-BASED</span>
          </div>
          <h2 id="demo-result-title">{isLoading ? 'Reviewing indicators' : analysisResult ? 'Assessment results' : 'Assessment results'}</h2>
          {isLoading ? (
            <div className="demo-loading-state">
              <span className="loading-orbit"><LoaderCircle size={23} /></span>
              <p>Applying configured warning-sign rules...</p>
            </div>
          ) : analysisResult ? (
            <div className="analysis-results">
              <div className={`risk-summary risk-${analysisResult.risk_level.toLowerCase().replace(/\s+/g, '-')}`}>
                <div className="risk-score-row"><span>{analysisResult.risk_level}</span><strong>{analysisResult.risk_score}<small> / 100</small></strong></div>
                <div className="risk-meter" role="meter" aria-label="Preliminary risk score" aria-valuemin="0" aria-valuemax="100" aria-valuenow={analysisResult.risk_score}><span style={{ width: `${analysisResult.risk_score}%` }} /></div>
                <span className="risk-method-note">Preliminary rule-based assessment</span>
              </div>

              <div className="result-detail-block">
                <h3>{analysisResult.detected_indicators.length ? 'Detected indicators' : 'No configured indicators matched'}</h3>
                {analysisResult.detected_indicators.length ? (
                  <ul className="indicator-list">
                    {analysisResult.detected_indicators.map((indicator) => (
                      <li key={indicator.name}>
                        <span className="indicator-check"><CheckCircle2 size={15} /></span>
                        <span className="indicator-copy"><strong>{indicator.name}</strong><small>{indicator.explanation}</small></span>
                        <span className="indicator-points">+{indicator.points}</span>
                      </li>
                    ))}
                  </ul>
                ) : <p className="no-indicators">No configured warning signs were found. This does not establish that the content is safe.</p>}
              </div>

              <div className="result-detail-block">
                <h3>What this means</h3>
                <p className="result-explanation">{analysisResult.explanation}</p>
              </div>

              <div className="result-detail-block">
                <h3>Recommended next steps</h3>
                <ul className="recommendation-list">
                  {analysisResult.recommendations.map((recommendation) => <li key={recommendation}>{recommendation}</li>)}
                </ul>
              </div>
            </div>
          ) : (
            <div className="result-placeholder">
              <span className="placeholder-illustration"><CircleHelp size={28} /></span>
              <p>Your preliminary assessment will appear here.</p>
              <span>Submit content to check it against configured rules.</span>
            </div>
          )}
          <div className="result-card-footnote"><ClipboardCheck size={15} /><span>Rule-based signals are preliminary and may miss or misidentify scams. A low score is not proof of safety.</span></div>
        </section>

        <div className="detector-privacy-footnote"><ShieldCheck size={15} /> Sent to your local ScamShield backend for a preliminary rule-based assessment. Never submit sensitive credentials.</div>
      </div>
    </main>
  )
}

export default Detector
