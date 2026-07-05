import { useState } from "react";
import axios from "axios";
import SyntaxHighlighter from "react-syntax-highlighter";
import { atomOneDark } from "react-syntax-highlighter/dist/esm/styles/hljs";
import { Code2, Shield, Zap, CheckCircle, AlertTriangle, RefreshCw } from "lucide-react";
import "./App.css";

const LANGUAGES = ["python", "javascript", "java", "cpp", "typescript"];

function ScoreBadge({ score }) {
  const color = score >= 8 ? "#22c55e" : score >= 5 ? "#f59e0b" : "#ef4444";
  return (
    <div className="score-badge" style={{ borderColor: color, color }}>
      <span className="score-number">{score}</span>
      <span className="score-label">/10</span>
    </div>
  );
}

function App() {
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("python");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleReview = async () => {
    if (!code.trim()) {
      setError("Please paste some code first.");
      return;
    }
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await axios.post("https://ai-code-reviewer-production-3e2d.up.railway.app/review", {
        code,
        language,
      });
      setResult(res.data);
    } catch (err) {
      setError("Something went wrong. Make sure the backend is running.");
    }
    setLoading(false);
  };

  return (
    <div className="app">
      <header className="header">
        <Code2 size={32} color="#d4af37" />
        <div>
          <h1>AI Code Review Assistant</h1>
          <p>Paste your code. Get instant expert review.</p>
        </div>
      </header>

      <div className="main-grid">
        <div className="panel input-panel">
          <div className="panel-header">
            <span>Your Code</span>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              {LANGUAGES.map((l) => (
                <option key={l} value={l}>
                  {l.charAt(0).toUpperCase() + l.slice(1)}
                </option>
              ))}
            </select>
          </div>
          <textarea
            className="code-input"
            placeholder="Paste your code here..."
            value={code}
            onChange={(e) => setCode(e.target.value)}
            spellCheck={false}
          />
          <button
            className="review-btn"
            onClick={handleReview}
            disabled={loading}
          >
            {loading ? (
              <>
                <RefreshCw size={16} className="spin" /> Analyzing...
              </>
            ) : (
              <>
                <Zap size={16} /> Review Code
              </>
            )}
          </button>
          {error && <p className="error">{error}</p>}
        </div>

        <div className="panel results-panel">
          <div className="panel-header">
            <span>Review Results</span>
          </div>

          {!result && !loading && (
            <div className="empty-state">
              <Code2 size={48} color="#333" />
              <p>Your review will appear here</p>
            </div>
          )}

          {loading && (
            <div className="empty-state">
              <RefreshCw size={48} color="#d4af37" className="spin" />
              <p>AI is reviewing your code...</p>
            </div>
          )}

          {result && (
            <div className="results">
              <div className="result-card score-card">
                <ScoreBadge score={result.quality_score} />
                <p>{result.score_explanation}</p>
              </div>

              {result.bugs?.length > 0 && (
                <div className="result-card">
                  <h3>
                  <AlertTriangle size={16} color="#ef4444" /> Bugs Found
                  </h3>
                  <ul>
                    {result.bugs.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                </div>
              )}

              {result.security_issues?.length > 0 && (
                <div className="result-card">
                  <h3>
                    <Shield size={16} color="#f59e0b" /> Security Issues
                  </h3>
                  <ul>
                    {result.security_issues.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
              )}

              {result.improvements?.length > 0 && (
                <div className="result-card">
                  <h3>
                    <CheckCircle size={16} color="#22c55e" /> Improvements
                  </h3>
                  <ul>
                    {result.improvements.map((imp, i) => (
                      <li key={i}>{imp}</li>
                    ))}
                  </ul>
                </div>
              )}

              {result.refactored_code && (
                <div className="result-card">
                  <h3>
                    <Code2 size={16} color="#d4af37" /> Refactored Code
                  </h3>
                  <SyntaxHighlighter language={language} style={atomOneDark}>
                    {result.refactored_code}
                  </SyntaxHighlighter>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;