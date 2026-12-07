"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { apiBase } from "../../../../../client";
import { useAccountContext } from "../../../../../account/AccountContext";
import { isFaculty, type Attempt, type Question, type Quiz } from "../../types";

export default function QuizPreview() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const faculty = isFaculty(currentUser?.role);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [index, setIndex] = useState(0);
  const [code, setCode] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [result, setResult] = useState<Attempt | null>(null);
  const [seconds, setSeconds] = useState<number | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch(`${apiBase()}/api/quizzes/${qid}`)
      .then((response) => response.json())
      .then((data: Quiz) => {
        const questions = data.shuffleAnswers
          ? [...(data.questions || [])].sort(() => Math.random() - 0.5)
          : data.questions || [];
        setQuiz({ ...data, questions });
        setUnlocked(!data.accessCode);
        setSeconds((Number(data.timeLimit) || 0) * 60);
      })
      .catch(() => {});
  }, [qid]);

  useEffect(() => {
    if (!currentUser || faculty) return;
    fetch(`${apiBase()}/api/quizzes/${qid}/attempts?user=${currentUser._id}`)
      .then((response) => response.json())
      .then((rows: Attempt[]) => setAttempts(rows))
      .catch(() => {});
  }, [qid, currentUser, faculty]);

  useEffect(() => {
    if (result || seconds === null || !unlocked || !quiz) return;
    if (seconds > 0) {
      const timer = setTimeout(
        () => setSeconds((value) => (value === null ? value : value - 1)),
        1000,
      );
      return () => clearTimeout(timer);
    }
    const payload = quiz.questions.map((question) => ({
      questionId: question._id,
      value: answers[question._id] ?? "",
    }));
    if (faculty || !currentUser) {
      const local = gradeLocally(quiz.questions, payload);
      setResult({
        _id: "preview",
        quiz: quiz._id,
        user: currentUser?._id || "",
        score: local.score,
        possible: local.possible,
        submittedAt: new Date().toISOString(),
        answers: local.answers,
      });
      return;
    }
    fetch(`${apiBase()}/api/quizzes/${qid}/attempts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user: currentUser._id, answers: payload }),
    })
      .then(async (response) => {
        const body = await response.json();
        if (!response.ok) setMessage(body.error || "Could not submit");
        else setResult(body as Attempt);
      })
      .catch(() => {});
  }, [seconds, result, unlocked]);

  if (!quiz) return <p>Loading quiz...</p>;

  const allowed = quiz.multipleAttempts ? Number(quiz.howManyAttempts) || 1 : 1;
  const canTake = faculty || attempts.length < allowed;
  const latest = attempts[0];
  const questions = quiz.oneQuestionAtATime ? quiz.questions.slice(index, index + 1) : quiz.questions;

  const submit = async () => {
    const payload = quiz.questions.map((question) => ({
      questionId: question._id,
      value: answers[question._id] ?? "",
    }));
    if (faculty || !currentUser) {
      const local = gradeLocally(quiz.questions, payload);
      setResult({
        _id: "preview",
        quiz: quiz._id,
        user: currentUser?._id || "",
        score: local.score,
        possible: local.possible,
        submittedAt: new Date().toISOString(),
        answers: local.answers,
      });
      return;
    }
    const response = await fetch(`${apiBase()}/api/quizzes/${qid}/attempts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user: currentUser._id, answers: payload }),
    });
    const body = await response.json();
    if (!response.ok) {
      setMessage(body.error || "Could not submit");
      return;
    }
    setResult(body as Attempt);
  };

  return (
    <div id="wd-quiz-preview" className="max-w-3xl">
      <div className="mb-3 flex items-center justify-between">
        <h1 className="text-3xl font-normal">{quiz.title}</h1>
        {faculty && (
          <Link href={`/courses/${cid}/quizzes/${qid}/editor`} className="rounded border px-3 py-1.5 text-sm no-underline">
            Edit Quiz
          </Link>
        )}
      </div>
      {seconds !== null && seconds > 0 && !result && (
        <p className="mb-3 text-sm">Time left: {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}</p>
      )}
      {!unlocked && (
        <form
          className="mb-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (code === quiz.accessCode) setUnlocked(true);
            else setMessage("Access code does not match.");
          }}
        >
          <label className="mb-1 block text-sm" htmlFor="wd-access-code">Access code</label>
          <input id="wd-access-code" className="mr-2 rounded border px-2 py-1" value={code} onChange={(event) => setCode(event.target.value)} />
          <button type="submit" className="rounded bg-red-600 px-3 py-1 text-sm text-white">Continue</button>
        </form>
      )}
      {message && <p className="mb-3 text-red-600">{message}</p>}
      {latest && !faculty && !result && (
        <p className="mb-3 text-sm">
          Last attempt: {latest.score} / {latest.possible}. Attempts used: {attempts.length} of {allowed}.
        </p>
      )}
      {unlocked && !result && canTake &&
        questions.map((question) => (
          <QuestionView
            key={question._id}
            question={question}
            value={answers[question._id] ?? ""}
            locked={Boolean(quiz.lockQuestions && answers[question._id])}
            onChange={(value) => setAnswers({ ...answers, [question._id]: value })}
          />
        ))}
      {unlocked && !result && canTake && (
        <div className="mt-4 flex gap-2">
          {quiz.oneQuestionAtATime && index > 0 && (
            <button type="button" className="rounded border px-3 py-1.5 text-sm" onClick={() => setIndex(index - 1)}>
              Previous
            </button>
          )}
          {quiz.oneQuestionAtATime && index < quiz.questions.length - 1 && (
            <button type="button" className="rounded border px-3 py-1.5 text-sm" onClick={() => setIndex(index + 1)}>
              Next
            </button>
          )}
          <button type="button" className="rounded bg-red-600 px-3 py-1.5 text-sm text-white" onClick={() => submit()}>
            Submit
          </button>
        </div>
      )}
      {!canTake && !result && latest && <ResultView quiz={quiz} attempt={latest} />}
      {result && <ResultView quiz={quiz} attempt={result} />}
      <button type="button" className="mt-4 text-sm text-red-600" onClick={() => router.push(`/courses/${cid}/quizzes`)}>
        Back to quizzes
      </button>
    </div>
  );
}

function QuestionView({
  question,
  value,
  locked,
  onChange,
}: {
  question: Question;
  value: string;
  locked: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <fieldset className="mb-4 rounded border p-3" disabled={locked}>
      <legend className="px-1 font-semibold">
        {question.title} ({question.points} pts)
      </legend>
      <div className="mb-2" dangerouslySetInnerHTML={{ __html: question.question || "" }} />
      {question.type === "multiple" &&
        question.choices.map((choice) => (
          <label key={choice.text} className="mb-1 block text-sm">
            <input type="radio" name={question._id} checked={value === choice.text} onChange={() => onChange(choice.text)} /> {choice.text}
          </label>
        ))}
      {question.type === "truefalse" && (
        <div className="flex gap-4 text-sm">
          <label><input type="radio" name={question._id} checked={value === "true"} onChange={() => onChange("true")} /> True</label>
          <label><input type="radio" name={question._id} checked={value === "false"} onChange={() => onChange("false")} /> False</label>
        </div>
      )}
      {question.type === "blank" && (
        <input className="rounded border px-2 py-1" value={value} onChange={(event) => onChange(event.target.value)} />
      )}
    </fieldset>
  );
}

function ResultView({ quiz, attempt }: { quiz: Quiz; attempt: Attempt }) {
  return (
    <div className="mt-4">
      <h2 className="mb-2 text-xl">Score {attempt.score} / {attempt.possible}</h2>
      {quiz.questions.map((question) => {
        const answer = attempt.answers.find((item) => item.questionId === question._id);
        const correct = Boolean(answer?.correct);
        return (
          <p key={question._id} className={correct ? "text-green-700" : "text-red-700"}>
            {correct ? "✓" : "✗"} {question.title}: {answer?.value || "(blank)"}
          </p>
        );
      })}
    </div>
  );
}

function gradeLocally(
  questions: Question[],
  payload: { questionId: string; value: string }[],
) {
  let score = 0;
  let possible = 0;
  const answers = questions.map((question) => {
    const points = Number(question.points) || 0;
    possible += points;
    const value = payload.find((item) => item.questionId === question._id)?.value ?? "";
    let correct = false;
    if (question.type === "truefalse") correct = value === String(Boolean(question.correctTrue));
    else if (question.type === "blank") {
      correct = (question.blanks || []).some(
        (item) => item.trim().toLowerCase() === value.trim().toLowerCase(),
      );
    } else {
      const right = question.choices.find((choice) => choice.correct);
      correct = Boolean(right) && value === right?.text;
    }
    if (correct) score += points;
    return { questionId: question._id, value, correct };
  });
  return { score, possible, answers };
}
