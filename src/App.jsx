import React, { useState } from 'react';
import './App.css';
import { getFunctions, httpsCallable } from 'firebase/functions';

function App() {
  const [text, setText] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [expandedError, setExpandedError] = useState(null);
  const maxChars = 50000;

  const handleAnalyze = async () => {
    if (text.length < 10) {
      setError("Please enter at least 10 characters to analyze.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const functions = getFunctions();
      const analyzeText = httpsCallable(functions, 'analyzeText');
      const response = await analyzeText({ text });
      setResults(response.data);
    } catch (err) {
      setError("An error occurred during analysis. Please try again.");
      console.error(err);
    }
    setLoading(false);
  };

  const getErrorCount = (category) => {
    return results ? results.errors.filter(e => e.category === category).length : 0;
  }

  const handleCopy = () => {
    if (results) {
      const correctedText = results.errors.reduce((acc, error) => {
        return acc.replace(error.original, error.corrected);
      }, text);
      navigator.clipboard.writeText(correctedText);
    }
  };

  const handleDownload = () => {
    if (results) {
      let content = `Original Text:\n${text}\n\n`;
      content += `Corrected Text:\n${results.errors.reduce((acc, error) => {
        return acc.replace(error.original, error.corrected);
      }, text)}\n\n`;
      content += "Errors:\n";
      results.errors.forEach(error => {
        content += `- ${error.original} → ${error.corrected} (${error.category}, ${error.severity})\n`;
      });
      const blob = new Blob([content], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'corrections.txt';
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  const toggleErrorExplanation = (index) => {
    setExpandedError(expandedError === index ? null : index);
  };

  const handleAccept = (error) => {
    // In a real app, you would update the text with the correction
    console.log("Accepted:", error);
  };

  const handleReject = (error) => {
    // In a real app, you would ignore the correction
    console.log("Rejected:", error);
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Correcteur de Langue Française</h1>
      </header>
      <main className="main-container">
        <div className="left-panel">
          <textarea
            className="text-editor"
            placeholder="Tapez votre texte français ici..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={maxChars}
          />
          <div className="editor-footer">
            <span className="char-counter">{text.length} / {maxChars}</span>
            <div className="editor-buttons">
              <button onClick={() => setText('')}>Clear</button>
              <button onClick={handleAnalyze} disabled={loading}>
                {loading ? 'Analyzing...' : 'Analyze'}
              </button>
              <button onClick={handleCopy} disabled={!results}>Copy Corrected Text</button>
              <button onClick={handleDownload} disabled={!results}>Download Corrections</button>
            </div>
          </div>
          {error && <p className="error-message">{error}</p>}
        </div>
        <div className="right-panel">
          <div className="results-dashboard">
            <h2>Tableau de Bord</h2>
            <div className="quality-score">
              <h3>Score de Qualité Global</h3>
              <p>{results ? `${results.qualityScore}%` : 'N/A'}</p>
            </div>
            <div className="error-categories">
              <div className="error-card">
                <span className="error-badge red">🔴</span>
                <p>Orthographe</p>
                <span>{getErrorCount('Orthographe')}</span>
              </div>
              <div className="error-card">
                <span className="error-badge blue">🔵</span>
                <p>Grammaire</p>
                <span>{getErrorCount('Grammaire')}</span>
              </div>
              <div className="error-card">
                <span className="error-badge green">🟢</span>
                <p>Conjugaison</p>
                <span>{getErrorCount('Conjugaison')}</span>
              </div>
              <div className="error-card">
                <span className="error-badge orange">🟠</span>
                <p>Ponctuation</p>
                <span>{getErrorCount('Ponctuation')}</span>
              </div>
              <div className="error-card">
                <span className="error-badge purple">🟣</span>
                <p>Clarté</p>
                <span>{getErrorCount('Clarté')}</span>
              </div>
            </div>
            <div className="error-list">
              <h3>Erreurs Détectées</h3>
              {results && results.errors.map((error, index) => (
                <div className="error-item" key={index} onClick={() => toggleErrorExplanation(index)}>
                  <p>{error.original} → {error.corrected}</p>
                  <div className="error-details">
                    <span className={`error-badge ${error.category.toLowerCase()}`}>{error.category}</span>
                    <span>{error.severity}</span>
                  </div>
                  {expandedError === index && (
                    <div className="error-explanation">
                      <p>{error.explanation}</p>
                      <div className="error-actions">
                        <button onClick={() => handleAccept(error)}>Accept</button>
                        <button onClick={() => handleReject(error)}>Reject</button>
                        <a href="#" target="_blank" rel="noopener noreferrer">Learn More</a>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
