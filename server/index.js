import express from 'express';
import cors from 'cors';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const QUESTIONS_PATH = path.join(ROOT_DIR, 'data', 'questions.json');
const RESULTS_PATH = path.join(ROOT_DIR, 'data', 'results.json');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

async function loadExamData() {
  const raw = await fs.readFile(QUESTIONS_PATH, 'utf-8');
  return JSON.parse(raw);
}

const SAMPLE_RESULTS = [
  {
    id: 'sample-1',
    examId: 'web-fundamentals-101',
    examTitle: 'Web & Computer Science Fundamentals',
    candidateName: 'Aarav Sharma',
    score: 14,
    maxScore: 15,
    percentage: 93,
    passed: true,
    passingPercentage: 60,
    correctCount: 14,
    wrongCount: 1,
    unattemptedCount: 0,
    totalQuestions: 15,
    timeTakenSeconds: 412,
    submittedAt: '2026-12-16T04:30:00.000Z',
  },
  {
    id: 'sample-2',
    examId: 'web-fundamentals-101',
    examTitle: 'Web & Computer Science Fundamentals',
    candidateName: 'Maya Lin',
    score: 12,
    maxScore: 15,
    percentage: 80,
    passed: true,
    passingPercentage: 60,
    correctCount: 12,
    wrongCount: 2,
    unattemptedCount: 1,
    totalQuestions: 15,
    timeTakenSeconds: 535,
    submittedAt: '2026-12-16T03:45:00.000Z',
  },
  {
    id: 'sample-3',
    examId: 'web-fundamentals-101',
    examTitle: 'Web & Computer Science Fundamentals',
    candidateName: 'Rohan Patel',
    score: 9,
    maxScore: 15,
    percentage: 60,
    passed: true,
    passingPercentage: 60,
    correctCount: 9,
    wrongCount: 5,
    unattemptedCount: 1,
    totalQuestions: 15,
    timeTakenSeconds: 690,
    submittedAt: '2026-12-15T18:20:00.000Z',
  },
  {
    id: 'sample-4',
    examId: 'web-fundamentals-101',
    examTitle: 'Web & Computer Science Fundamentals',
    candidateName: 'Priya Nair',
    score: 7,
    maxScore: 15,
    percentage: 47,
    passed: false,
    passingPercentage: 60,
    correctCount: 7,
    wrongCount: 6,
    unattemptedCount: 2,
    totalQuestions: 15,
    timeTakenSeconds: 604,
    submittedAt: '2026-12-15T15:10:00.000Z',
  },
];

async function loadResults() {
  try {
    const raw = await fs.readFile(RESULTS_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    if (err.code === 'ENOENT') {
      await fs.writeFile(
        RESULTS_PATH,
        JSON.stringify(SAMPLE_RESULTS, null, 2),
        'utf-8'
      );
      return [...SAMPLE_RESULTS];
    }
    throw err;
  }
}

async function saveResult(entry) {
  const results = await loadResults();
  results.unshift(entry);
  // Keep latest 50 attempts for the demo
  const trimmed = results.slice(0, 50);
  await fs.writeFile(RESULTS_PATH, JSON.stringify(trimmed, null, 2), 'utf-8');
}

function normalizeAnswer(value) {
  return String(value ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function isAnswerCorrect(question, userAnswer) {
  const normalizedUser = normalizeAnswer(userAnswer);
  if (!normalizedUser) return false;

  if (question.type === 'short' && Array.isArray(question.acceptedAnswers)) {
    return question.acceptedAnswers.some(
      (accepted) => normalizeAnswer(accepted) === normalizedUser
    );
  }
  return normalizeAnswer(question.correctAnswer) === normalizedUser;
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/exam', async (_req, res) => {
  try {
    const data = await loadExamData();
    const sanitizedQuestions = data.questions.map(
      ({ id, type, question, options }) => ({
        id,
        type,
        question,
        ...(options ? { options } : {}),
      })
    );
    res.json({
      exam: {
        ...data.exam,
        totalQuestions: sanitizedQuestions.length,
      },
      questions: sanitizedQuestions,
    });
  } catch (err) {
    console.error('Failed to load exam:', err);
    res.status(500).json({ error: 'Failed to load exam data' });
  }
});

app.post('/api/exam/submit', async (req, res) => {
  try {
    const { candidateName, answers = {}, timeTakenSeconds = 0 } = req.body ?? {};
    const data = await loadExamData();
    const { exam, questions } = data;

    let correctCount = 0;
    let wrongCount = 0;
    let unattemptedCount = 0;

    const breakdown = questions.map((q) => {
      const rawUserAnswer = answers[String(q.id)] ?? answers[q.id] ?? '';
      const trimmedUserAnswer = String(rawUserAnswer).trim();
      const attempted = trimmedUserAnswer.length > 0;
      const correct = attempted ? isAnswerCorrect(q, trimmedUserAnswer) : false;

      if (!attempted) {
        unattemptedCount += 1;
      } else if (correct) {
        correctCount += 1;
      } else {
        wrongCount += 1;
      }

      return {
        id: q.id,
        type: q.type,
        question: q.question,
        options: q.options ?? null,
        userAnswer: attempted ? trimmedUserAnswer : null,
        correctAnswer: q.correctAnswer,
        isCorrect: correct,
        attempted,
        explanation: q.explanation,
      };
    });

    const maxScore = questions.length * exam.marksPerQuestion;
    const rawScore =
      correctCount * exam.marksPerQuestion - wrongCount * exam.negativeMarking;
    const score = Math.max(0, Number(rawScore.toFixed(2)));
    const percentage =
      maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
    const passed = percentage >= exam.passingPercentage;

    const result = {
      id: `attempt-${Date.now()}`,
      examId: exam.id,
      examTitle: exam.title,
      candidateName:
        String(candidateName ?? '').trim() || 'Anonymous Candidate',
      score,
      maxScore,
      percentage,
      passed,
      passingPercentage: exam.passingPercentage,
      correctCount,
      wrongCount,
      unattemptedCount,
      totalQuestions: questions.length,
      timeTakenSeconds: Math.max(0, Number(timeTakenSeconds) || 0),
      submittedAt: new Date().toISOString(),
    };

    await saveResult(result);

    res.json({
      result,
      breakdown,
    });
  } catch (err) {
    console.error('Failed to grade exam:', err);
    res.status(500).json({ error: 'Failed to submit and grade exam' });
  }
});

app.get('/api/results', async (_req, res) => {
  try {
    const results = await loadResults();
    res.json({ results });
  } catch (err) {
    console.error('Failed to load results:', err);
    res.status(500).json({ error: 'Failed to load results' });
  }
});

// Serve built frontend in production if dist/ exists
app.use(express.static(DIST_DIR));
app.get('/{*splat}', async (req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  try {
    await fs.access(path.join(DIST_DIR, 'index.html'));
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  } catch {
    res.status(404).send('Frontend not built yet. Run npm run dev or npm run build.');
  }
});

app.listen(PORT, () => {
  console.log(`SimpleExam API server running on http://localhost:${PORT}`);
});
