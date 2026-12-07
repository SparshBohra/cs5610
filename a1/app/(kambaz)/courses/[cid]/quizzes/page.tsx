"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { FaBan, FaCheckCircle, FaEllipsisV, FaPlus } from "react-icons/fa";
import { apiBase } from "../../../client";
import { useAccountContext } from "../../../account/AccountContext";
import { availability, isFaculty, type Attempt, type Quiz } from "./types";

export default function QuizList() {
  const { cid } = useParams<{ cid: string }>();
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const faculty = isFaculty(currentUser?.role);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [menu, setMenu] = useState<string | null>(null);
  const [sort, setSort] = useState<"name" | "due" | "available">("name");

  const load = async () => {
    const response = await fetch(`${apiBase()}/api/courses/${cid}/quizzes`);
    if (!response.ok) return;
    const data = (await response.json()) as Quiz[];
    setQuizzes(data);
    if (!currentUser || faculty) return;
    const next: Record<string, number> = {};
    await Promise.all(
      data.map(async (quiz) => {
        const attemptResponse = await fetch(
          `${apiBase()}/api/quizzes/${quiz._id}/attempts?user=${currentUser._id}`,
        );
        if (!attemptResponse.ok) return;
        const attempts = (await attemptResponse.json()) as Attempt[];
        if (attempts[0]) next[quiz._id] = attempts[0].score;
      }),
    );
    setScores(next);
  };

  useEffect(() => {
    load().catch(() => {});
  }, [cid, currentUser?._id]);

  const save = async (quiz: Quiz, patch: Partial<Quiz>) => {
    await fetch(`${apiBase()}/api/quizzes/${quiz._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...quiz, ...patch }),
    });
    await load();
  };

  const addQuiz = async () => {
    const response = await fetch(`${apiBase()}/api/courses/${cid}/quizzes`, {
      method: "POST",
    });
    if (!response.ok) return;
    const quiz = (await response.json()) as Quiz;
    router.push(`/courses/${cid}/quizzes/${quiz._id}/editor`);
  };

  const visible = (faculty ? quizzes : quizzes.filter((quiz) => quiz.published))
    .slice()
    .sort((a, b) => {
      if (sort === "due") return String(a.due).localeCompare(String(b.due));
      if (sort === "available") {
        return String(a.available).localeCompare(String(b.available));
      }
      return a.title.localeCompare(b.title);
    });

  return (
    <div id="wd-quizzes">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-3xl font-normal">Quizzes</h1>
        {faculty && (
          <div className="flex items-center gap-2">
            <label className="text-sm" htmlFor="wd-quiz-sort">
              Sort
            </label>
            <select
              id="wd-quiz-sort"
              className="rounded border px-2 py-1 text-sm"
              value={sort}
              onChange={(event) =>
                setSort(event.target.value as "name" | "due" | "available")
              }
            >
              <option value="name">Name</option>
              <option value="due">Due date</option>
              <option value="available">Available date</option>
            </select>
            <button
              type="button"
              id="wd-add-quiz"
              className="inline-flex items-center gap-1 rounded bg-red-600 px-3 py-1.5 text-sm text-white"
              onClick={addQuiz}
            >
              <FaPlus /> Quiz
            </button>
          </div>
        )}
      </div>
      {visible.length === 0 && (
        <p className="text-neutral-600">
          {faculty
            ? "No quizzes yet. Click + Quiz to add one."
            : "No quizzes have been published."}
        </p>
      )}
      <ul className="m-0 list-none p-0">
        {visible.map((quiz) => (
          <li
            key={quiz._id}
            className="mb-3 rounded border border-neutral-300 p-3"
          >
            <div className="flex items-start justify-between gap-3">
              <button
                type="button"
                className="text-left"
                onClick={() => router.push(`/courses/${cid}/quizzes/${quiz._id}`)}
              >
                <span className="text-lg font-semibold text-red-700">
                  {quiz.title}
                </span>
              </button>
              {faculty && (
                <div className="relative flex items-center gap-2">
                  <button
                    type="button"
                    aria-label={quiz.published ? "Unpublish" : "Publish"}
                    onClick={() => save(quiz, { published: !quiz.published })}
                  >
                    {quiz.published ? (
                      <FaCheckCircle className="text-green-600" />
                    ) : (
                      <FaBan className="text-red-600" />
                    )}
                  </button>
                  <button
                    type="button"
                    aria-label="Quiz menu"
                    onClick={() => setMenu(menu === quiz._id ? null : quiz._id)}
                  >
                    <FaEllipsisV />
                  </button>
                  {menu === quiz._id && (
                    <div className="absolute top-6 right-0 z-10 w-36 rounded border bg-white p-2 text-sm shadow">
                      <button
                        type="button"
                        className="block w-full py-1 text-left"
                        onClick={() =>
                          router.push(`/courses/${cid}/quizzes/${quiz._id}/editor`)
                        }
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="block w-full py-1 text-left"
                        onClick={() => save(quiz, { published: !quiz.published })}
                      >
                        {quiz.published ? "Unpublish" : "Publish"}
                      </button>
                      <button
                        type="button"
                        className="block w-full py-1 text-left text-red-600"
                        onClick={async () => {
                          await fetch(`${apiBase()}/api/quizzes/${quiz._id}`, {
                            method: "DELETE",
                          });
                          setMenu(null);
                          await load();
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
            <p className="mt-2 text-sm text-neutral-700">
              {availability(quiz)} | Due {quiz.due || "none"} | {quiz.points} pts |{" "}
              {quiz.questions?.length || 0} questions
              {scores[quiz._id] !== undefined ? ` | Score ${scores[quiz._id]}` : ""}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
