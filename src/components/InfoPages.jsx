import React from 'react';

export function HowToAttendPage({ onBack }) {
  const steps = [
    {
      title: '1. Check Exam Rules & Enter Your Name',
      body: 'On the home screen, review the total number of questions, time limit, passing score, and marking rules. Enter your full name (or leave it blank to appear as Anonymous Candidate) and tap Start Exam.',
    },
    {
      title: '2. Read & Answer Each Question',
      body: 'SimpleExam supports Multiple Choice (tap an option), True/False (tap True or False), and Short Answer questions (type your response). You can clear your response at any time before submitting.',
    },
    {
      title: '3. Navigate & Mark for Review',
      body: 'Use Previous and Next to move between questions, or tap any number in the Question Palette to jump directly. Tap Mark for Review on any question you want to double-check later.',
    },
    {
      title: '4. Watch the Countdown Timer',
      body: 'The live timer in the top bar shows your remaining time. It turns red during the final 60 seconds. If the timer reaches 00:00, your exam is submitted automatically so your progress is never lost.',
    },
    {
      title: '5. Submit & Review Your Results',
      body: 'Tap Submit (or Finish & Submit on the last question) and confirm in the popup. You will immediately see your score, percentage, Pass/Fail status, and a question-by-question breakdown with explanations.',
    },
  ];

  return (
    <section className="card stack-md">
      <div className="row-between">
        <div>
          <h1>How to Attend the Exam</h1>
          <p className="muted">A quick step-by-step guide for students</p>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onBack}>
          ← Back to Home
        </button>
      </div>

      <div className="guide-list">
        {steps.map((step) => (
          <div key={step.title} className="guide-item">
            <h3>{step.title}</h3>
            <p className="muted" style={{ margin: '6px 0 0' }}>
              {step.body}
            </p>
          </div>
        ))}
      </div>

      <div className="stat-box">
        <strong>Quick Tip for Mobile Users:</strong>
        <p className="muted" style={{ margin: '4px 0 0' }}>
          The Question Palette appears right below the question card on phones, so you can
          easily check which questions are answered (green), marked for review (amber), or
          unanswered.
        </p>
      </div>
    </section>
  );
}

export function PrivacyPolicyPage({ onBack }) {
  return (
    <section className="card stack-md">
      <div className="row-between">
        <div>
          <h1>Privacy Policy</h1>
          <p className="muted">Last updated: December 2026</p>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onBack}>
          ← Back to Home
        </button>
      </div>

      <div className="stack-md policy-content">
        <div>
          <h3>1. Information We Collect</h3>
          <p className="muted">
            SimpleExam™ collects only the information you voluntarily provide when taking an
            assessment: your candidate name (optional), your submitted answers, your calculated
            score, and the time taken to complete the exam.
          </p>
        </div>

        <div>
          <h3>2. How Your Data Is Used</h3>
          <p className="muted">
            Your answers are graded on the server to generate your score and answer breakdown.
            Completed attempts are stored locally in the application&apos;s results file so recent
            attempts can be displayed on the home screen.
          </p>
        </div>

        <div>
          <h3>3. Cookies &amp; Local Storage</h3>
          <p className="muted">
            We do not use advertising cookies or third-party analytics trackers. Your browser&apos;s{' '}
            <code>localStorage</code> is used solely to remember your Light/Dark mode theme
            preference.
          </p>
        </div>

        <div>
          <h3>4. Data Retention</h3>
          <p className="muted">
            For this demo, only the 50 most recent exam attempts are retained. You can request
            removal of demo attempt records by clearing or resetting the server&apos;s{' '}
            <code>data/results.json</code> file.
          </p>
        </div>
      </div>
    </section>
  );
}

export function TermsPage({ onBack }) {
  return (
    <section className="card stack-md">
      <div className="row-between">
        <div>
          <h1>Terms &amp; Conditions</h1>
          <p className="muted">Last updated: December 2026</p>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onBack}>
          ← Back to Home
        </button>
      </div>

      <div className="stack-md policy-content">
        <div>
          <h3>1. Acceptance of Terms</h3>
          <p className="muted">
            By accessing or taking an assessment on SimpleExam™, you agree to follow these Terms
            and Conditions and any exam-specific rules displayed before you begin.
          </p>
        </div>

        <div>
          <h3>2. Fair Assessment Conduct</h3>
          <p className="muted">
            Students are expected to complete exams honestly without unauthorized assistance,
            automated tools, or attempts to manipulate client-side timers or server endpoints.
          </p>
        </div>

        <div>
          <h3>3. Grading &amp; Time Limits</h3>
          <p className="muted">
            All submissions are graded automatically by the backend server using the configured
            marking scheme. Exams automatically submit when the countdown timer reaches zero.
          </p>
        </div>

        <div>
          <h3>4. Intellectual Property &amp; Demo Disclaimer</h3>
          <p className="muted">
            The SimpleExam™ name, logo, and interface are provided as a demonstration online exam
            platform. Sample questions and results are for educational and testing purposes only.
          </p>
        </div>
      </div>
    </section>
  );
}
