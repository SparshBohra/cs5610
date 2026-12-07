"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { apiBase } from "../../../../client";
import { useAccountContext } from "../../../../account/AccountContext";
import { isFaculty, type Attempt, type Quiz } from "../types";

export default function QuizDetails() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const faculty = isFaculty(currentUser?.role);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [attempt, setAttempt] = useState<Attempt | null>(null);

  useEffect(() => {
    fetch(`${apiBase()}/api/quizzes/${qid}`)
      .then((response) => response.json())
      .then(setQuiz)
      .catch(() => {});
  }, [qid]);

  useEffect(() => {
    if (!currentUser || faculty) return;
    fetch(`${apiBase()}/api/quizzes/${qid}/attempts?user=${currentUser._id}`)
      .then((response) => response.json())
      .then((rows: Attempt[]) => setAttempt(rows[0] ?? null))
      .catch(() => {});
  }, [qid, currentUser, faculty]);

  if (!quiz) return <p>Loading quiz...</p>;
  const allowed = quiz.multipleAttempts ? quiz.howManyAttempts : 1;

  return (
    <div id="wd-quiz-details" className="max-w-3xl">
      <h1 className="mb-4 text-3xl font-normal">{quiz.title}</h1>
      <div className="mb-4 flex flex-wrap gap-2">
        {faculty ? (
          <>
            <Link
              href={`/courses/${cid}/quizzes/${qid}/preview`}
              className="rounded border px-3 py-1.5 text-sm no-underline"
            >
              Preview
            </Link>
            <Link
              href={`/courses/${cid}/quizzes/${qid}/editor`}
              className="rounded bg-red-600 px-3 py-1.5 text-sm text-white no-underline"
            >
              Edit
            </Link>
          </>
        ) : (
          <button
            type="button"
            className="rounded bg-red-600 px-3 py-1.5 text-sm text-white"
            onClick={() => router.push(`/courses/${cid}/quizzes/${qid}/preview`)}
          >
            {attempt ? "View last attempt" : "Start quiz"}
          </button>
        )}
      </div>
      <dl className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
        <div>Quiz type: {quiz.quizType}</div>
        <div>Points: {quiz.points}</div>
        <div>Assignment group: {quiz.assignmentGroup}</div>
        <div>Shuffle answers: {quiz.shuffleAnswers ? "Yes" : "No"}</div>
        <div>Time limit: {quiz.timeLimit} minutes</div>
        <div>Multiple attempts: {quiz.multipleAttempts ? "Yes" : "No"}</div>
        <div>How many attempts: {allowed}</div>
        <div>Show correct answers: {quiz.showCorrectAnswers}</div>
        <div>Access code: {quiz.accessCode || "none"}</div>
        <div>One question at a time: {quiz.oneQuestionAtATime ? "Yes" : "No"}</div>
        <div>Webcam required: {quiz.webcamRequired ? "Yes" : "No"}</div>
        <div>Lock questions after answering: {quiz.lockQuestions ? "Yes" : "No"}</div>
        <div>Due: {quiz.due || "none"}</div>
        <div>Available: {quiz.available || "none"}</div>
        <div>Until: {quiz.until || "none"}</div>
      </dl>
      {attempt && (
        <p className="mt-4">
          Last score: {attempt.score} / {attempt.possible} on{" "}
          {new Date(attempt.submittedAt).toLocaleString()}
        </p>
      )}
      <div
        className="prose mt-4"
        dangerouslySetInnerHTML={{ __html: quiz.description || "" }}
      />
    </div>
  );
}
