import React, { useEffect, useState, useCallback, useRef } from 'react';
import Logo from './components/Logo.jsx';
import {
  HowToAttendPage,
  PrivacyPolicyPage,
  TermsPage,
} from './components/InfoPages.jsx';

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function getQuestionTypeLabel(type) {
  if (type === 'tf') return 'True / False';
  if (type === 'short') return 'Short Answer';
  return 'Multiple Choice';
}

export default function App() {
  const [phase, setPhase] = useState('start'); // 'start' | 'exam' | 'results'
  const [exam, setExam] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [recentResults, setRecentResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [candidateName, setCandidateName] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [marked, setMarked] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [submissionData, setSubmissionData] = useState(null);
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('simpleexam-theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  });
  const submittedRef = useRef(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('simpleexam-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const fetchInitialData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [examRes, resultsRes] = await Promise.all([
        fetch('/api/exam'),
        fetch('/api/results'),
      ]);
      if (!examRes.ok) throw new Error('Could not load exam from server.');
      const examJson = await examRes.json();
      setExam(examJson.exam);
      setQuestions(examJson.questions || []);

      if (resultsRes.ok) {
        const resultsJson = await resultsRes.json();
        setRecentResults(resultsJson.results || []);
      }
    } catch (err) {
      setError(err.message || 'Failed to connect to backend server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInitialData();
  }, [fetchInitialData]);

  const handleSubmitExam = useCallback(async () => {
    if (submittedRef.current || !exam) return;
    submittedRef.current = true;
    setSubmitting(true);
    setShowConfirmModal(false);
    setError('');

    const totalSeconds = exam.durationMinutes * 60;
    const timeTakenSeconds = Math.max(0, totalSeconds - secondsLeft);

    try {
      const res = await fetch('/api/exam/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidateName,
          answers,
          timeTakenSeconds,
        }),
      });
      if (!res.ok) throw new Error('Failed to submit exam.');
      const data = await res.json();
      setSubmissionData(data);
      setPhase('results');
      // Refresh recent results list
      const resultsRes = await fetch('/api/results');
      if (resultsRes.ok) {
        const resultsJson = await resultsRes.json();
        setRecentResults(resultsJson.results || []);
      }
    } catch (err) {
      submittedRef.current = false;
      setError(err.message || 'Submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }, [exam, secondsLeft, candidateName, answers]);

  useEffect(() => {
    if (phase !== 'exam') return;
    if (secondsLeft <= 0) {
      handleSubmitExam();
      return;
    }
    const timer = setInterval(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [phase, secondsLeft, handleSubmitExam]);

  const startExam = () => {
    if (!exam) return;
    submittedRef.current = false;
    setAnswers({});
    setMarked({});
    setCurrentIndex(0);
    setSubmissionData(null);
    setSecondsLeft(exam.durationMinutes * 60);
    setPhase('exam');
  };

  const setAnswer = (questionId, value) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const clearAnswer = (questionId) => {
    setAnswers((prev) => {
      const next = { ...prev };
      delete next[questionId];
      return next;
    });
  };

  const toggleMark = (questionId) => {
    setMarked((prev) => ({ ...prev, [questionId]: !prev[questionId] }));
  };

  const answeredCount = questions.filter(
    (q) => String(answers[q.id] ?? '').trim().length > 0
  ).length;
  const unansweredCount = questions.length - answeredCount;
  const currentQuestion = questions[currentIndex];

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <button
            type="button"
            className="brand-btn"
            onClick={() => {
              if (phase !== 'exam') setPhase('start');
            }}
            aria-label="SimpleExam Home"
          >
            <Logo size={34} />
          </button>
          <div className="topbar-actions">
            {phase !== 'exam' && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setPhase('guide')}
              >
                How to Attend
              </button>
            )}
            {phase === 'exam' && (
              <>
                <span
                  className={`timer-pill ${secondsLeft <= 60 ? 'danger' : ''}`}
                  aria-live="polite"
                >
                  {formatTime(secondsLeft)}
                </span>
                <button
                  type="button"
                  className="btn btn-success btn-sm"
                  onClick={() => setShowConfirmModal(true)}
                  disabled={submitting}
                >
                  Submit
                </button>
              </>
            )}
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
            </button>
          </div>
        </div>
      </header>

      <main className="container stack-lg app-main">
        {error && <div className="error-banner">{error}</div>}

        {loading && (
          <div className="card">
            <p className="muted">Loading exam...</p>
          </div>
        )}

        {!loading && phase === 'start' && exam && (
          <>
            <section className="card stack-md">
              <div className="stack-sm">
                <h1>{exam.title}</h1>
                <p className="muted">{exam.description}</p>
              </div>

              <div className="rules-grid">
                <div className="stat-box">
                  <div className="stat-label">Questions</div>
                  <div className="stat-value">{exam.totalQuestions}</div>
                </div>
                <div className="stat-box">
                  <div className="stat-label">Duration</div>
                  <div className="stat-value">{exam.durationMinutes} min</div>
                </div>
                <div className="stat-box">
                  <div className="stat-label">Passing Score</div>
                  <div className="stat-value">{exam.passingPercentage}%</div>
                </div>
                <div className="stat-box">
                  <div className="stat-label">Negative Marking</div>
                  <div className="stat-value">
                    {exam.negativeMarking > 0 ? `-${exam.negativeMarking}` : 'None'}
                  </div>
                </div>
              </div>

              <div className="stack-sm">
                <label htmlFor="candidateName" style={{ fontWeight: 600 }}>
                  Candidate Name
                </label>
                <input
                  id="candidateName"
                  type="text"
                  className="input"
                  placeholder="Enter your name (optional)"
                  value={candidateName}
                  onChange={(e) => setCandidateName(e.target.value)}
                  style={{ maxWidth: 360 }}
                />
              </div>

              <div className="row">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={startExam}
                  disabled={questions.length === 0}
                >
                  Start Exam
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setPhase('guide')}
                >
                  How to Attend Exam
                </button>
              </div>
            </section>

            {recentResults.length > 0 && (
              <section className="card stack-md">
                <h2>Recent Attempts</h2>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Candidate</th>
                        <th>Score</th>
                        <th>Percentage</th>
                        <th>Status</th>
                        <th>Time Taken</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentResults.slice(0, 10).map((r) => (
                        <tr key={r.id}>
                          <td>{r.candidateName}</td>
                          <td>
                            {r.score} / {r.maxScore}
                          </td>
                          <td>{r.percentage}%</td>
                          <td>
                            <span
                              className={`badge ${
                                r.passed ? 'badge-pass' : 'badge-fail'
                              }`}
                            >
                              {r.passed ? 'PASS' : 'FAIL'}
                            </span>
                          </td>
                          <td>{formatTime(r.timeTakenSeconds)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </>
        )}

        {!loading && phase === 'exam' && currentQuestion && (
          <div className="exam-layout">
            <section className="card stack-md">
              <div className="row-between">
                <span className="muted" style={{ fontWeight: 600 }}>
                  Question {currentIndex + 1} of {questions.length}
                </span>
                <span className="question-type-badge">
                  {getQuestionTypeLabel(currentQuestion.type)}
                </span>
              </div>

              <h2>{currentQuestion.question}</h2>

              {currentQuestion.type === 'short' ? (
                <div className="stack-sm">
                  <input
                    type="text"
                    className="input"
                    placeholder="Type your answer here..."
                    value={answers[currentQuestion.id] ?? ''}
                    onChange={(e) =>
                      setAnswer(currentQuestion.id, e.target.value)
                    }
                  />
                </div>
              ) : (
                <div className="options-list">
                  {currentQuestion.options?.map((option) => {
                    const isSelected = answers[currentQuestion.id] === option;
                    return (
                      <label
                        key={option}
                        className={`option-item ${isSelected ? 'selected' : ''}`}
                      >
                        <input
                          type="radio"
                          name={`question-${currentQuestion.id}`}
                          className="option-radio"
                          checked={isSelected}
                          onChange={() => setAnswer(currentQuestion.id, option)}
                        />
                        <span>{option}</span>
                      </label>
                    );
                  })}
                </div>
              )}

              <div className="row-between exam-actions" style={{ paddingTop: 8 }}>
                <div className="row">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => clearAnswer(currentQuestion.id)}
                    disabled={!answers[currentQuestion.id]}
                  >
                    Clear
                  </button>
                  <button
                    type="button"
                    className="btn btn-warning"
                    onClick={() => toggleMark(currentQuestion.id)}
                  >
                    {marked[currentQuestion.id]
                      ? 'Unmark Review'
                      : 'Mark for Review'}
                  </button>
                </div>

                <div className="row">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                    disabled={currentIndex === 0}
                  >
                    Previous
                  </button>
                  {currentIndex < questions.length - 1 ? (
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() =>
                        setCurrentIndex((i) =>
                          Math.min(questions.length - 1, i + 1)
                        )
                      }
                    >
                      Next
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-success"
                      onClick={() => setShowConfirmModal(true)}
                    >
                      Finish &amp; Submit
                    </button>
                  )}
                </div>
              </div>
            </section>

            <aside className="card stack-md">
              <h3>Question Palette</h3>
              <div className="palette-grid">
                {questions.map((q, idx) => {
                  const isAnswered =
                    String(answers[q.id] ?? '').trim().length > 0;
                  const isMarked = Boolean(marked[q.id]);
                  const isCurrent = idx === currentIndex;
                  const classes = [
                    'palette-btn',
                    isMarked ? 'marked' : isAnswered ? 'answered' : '',
                    isCurrent ? 'current' : '',
                  ]
                    .filter(Boolean)
                    .join(' ');
                  return (
                    <button
                      key={q.id}
                      type="button"
                      className={classes}
                      onClick={() => setCurrentIndex(idx)}
                      title={`Question ${idx + 1}`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <div className="legend">
                <span>
                  <span
                    className="legend-dot"
                    style={{ background: '#86efac' }}
                  />
                  Answered ({answeredCount})
                </span>
                <span>
                  <span
                    className="legend-dot"
                    style={{ background: '#fcd34d' }}
                  />
                  Marked
                </span>
                <span>
                  <span
                    className="legend-dot"
                    style={{ background: '#e2e8f0' }}
                  />
                  Unanswered ({unansweredCount})
                </span>
              </div>
            </aside>
          </div>
        )}

        {!loading && phase === 'results' && submissionData && (
          <>
            <section className="card stack-md">
              <div className="row-between">
                <div className="stack-sm">
                  <h1>Exam Results</h1>
                  <p className="muted">
                    Candidate: <strong>{submissionData.result.candidateName}</strong>
                  </p>
                </div>
                <span
                  className={`badge ${
                    submissionData.result.passed ? 'badge-pass' : 'badge-fail'
                  }`}
                  style={{ fontSize: '1rem', padding: '8px 18px' }}
                >
                  {submissionData.result.passed ? 'PASSED' : 'FAILED'}
                </span>
              </div>

              <div className="rules-grid">
                <div className="stat-box">
                  <div className="stat-label">Score</div>
                  <div className="stat-value">
                    {submissionData.result.score} /{' '}
                    {submissionData.result.maxScore}
                  </div>
                </div>
                <div className="stat-box">
                  <div className="stat-label">Percentage</div>
                  <div className="stat-value">
                    {submissionData.result.percentage}%
                  </div>
                </div>
                <div className="stat-box">
                  <div className="stat-label">Correct / Wrong</div>
                  <div className="stat-value">
                    {submissionData.result.correctCount} /{' '}
                    {submissionData.result.wrongCount}
                  </div>
                </div>
                <div className="stat-box">
                  <div className="stat-label">Time Taken</div>
                  <div className="stat-value">
                    {formatTime(submissionData.result.timeTakenSeconds)}
                  </div>
                </div>
              </div>

              <div className="row">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={startExam}
                >
                  Retake Exam
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setPhase('start')}
                >
                  Back to Home
                </button>
              </div>
            </section>

            <section className="card stack-md">
              <h2>Answer Review</h2>
              <div className="stack-md">
                {submissionData.breakdown.map((item, idx) => {
                  const statusClass = !item.attempted
                    ? 'unattempted'
                    : item.isCorrect
                    ? 'correct'
                    : 'wrong';
                  return (
                    <div key={item.id} className={`review-item ${statusClass}`}>
                      <div className="row-between" style={{ marginBottom: 8 }}>
                        <strong>
                          Q{idx + 1}. {item.question}
                        </strong>
                        <span
                          className={`badge ${
                            item.isCorrect ? 'badge-pass' : 'badge-fail'
                          }`}
                        >
                          {!item.attempted
                            ? 'Unattempted'
                            : item.isCorrect
                            ? 'Correct'
                            : 'Incorrect'}
                        </span>
                      </div>
                      <div className="stack-sm" style={{ fontSize: '0.94rem' }}>
                        <div>
                          <span className="muted">Your Answer: </span>
                          <strong>
                            {item.userAnswer ?? 'Not answered'}
                          </strong>
                        </div>
                        {!item.isCorrect && (
                          <div>
                            <span className="muted">Correct Answer: </span>
                            <strong style={{ color: 'var(--success)' }}>
                              {item.correctAnswer}
                            </strong>
                          </div>
                        )}
                        <div className="muted">{item.explanation}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </>
        )}

        {phase === 'guide' && (
          <HowToAttendPage onBack={() => setPhase('start')} />
        )}

        {phase === 'privacy' && (
          <PrivacyPolicyPage onBack={() => setPhase('start')} />
        )}

        {phase === 'terms' && <TermsPage onBack={() => setPhase('start')} />}
      </main>

      <footer className="footer">
        <div className="footer-inner">
          <span>
            © {new Date().getFullYear()} SimpleExam™. All rights reserved.
          </span>
          <div className="footer-links">
            <button
              type="button"
              className="link-btn"
              onClick={() => {
                if (phase !== 'exam') setPhase('guide');
              }}
              disabled={phase === 'exam'}
            >
              How to Attend Exam
            </button>
            <button
              type="button"
              className="link-btn"
              onClick={() => {
                if (phase !== 'exam') setPhase('privacy');
              }}
              disabled={phase === 'exam'}
            >
              Privacy Policy
            </button>
            <button
              type="button"
              className="link-btn"
              onClick={() => {
                if (phase !== 'exam') setPhase('terms');
              }}
              disabled={phase === 'exam'}
            >
              Terms &amp; Conditions
            </button>
          </div>
        </div>
      </footer>

      {showConfirmModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card stack-md">
            <h2>Submit Exam?</h2>
            <p className="muted">
              You have answered <strong>{answeredCount}</strong> out of{' '}
              <strong>{questions.length}</strong> questions.
              {unansweredCount > 0 &&
                ` ${unansweredCount} question(s) are still unanswered.`}
            </p>
            <div className="row" style={{ justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowConfirmModal(false)}
              >
                Review Answers
              </button>
              <button
                type="button"
                className="btn btn-success"
                onClick={handleSubmitExam}
                disabled={submitting}
              >
                {submitting ? 'Submitting...' : 'Confirm Submit'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
