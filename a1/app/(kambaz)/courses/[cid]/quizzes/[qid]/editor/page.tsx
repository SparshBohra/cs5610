"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { DefaultEditor } from "react-simple-wysiwyg";
import { apiBase } from "../../../../../client";
import { newQuestion, type Question, type Quiz } from "../../types";

const inputClass = "mb-3 w-full rounded border border-neutral-300 px-3 py-1.5";

export default function QuizEditor() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const router = useRouter();
  const [tab, setTab] = useState<"details" | "questions">("details");
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [editing, setEditing] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${apiBase()}/api/quizzes/${qid}`)
      .then((response) => response.json())
      .then((data: Quiz) => {
        setQuiz({ ...data, questions: data.questions || [] });
      })
      .catch(() => {});
  }, [qid]);

  if (!quiz) return <p>Loading editor...</p>;

  const setField = (patch: Partial<Quiz>) => setQuiz({ ...quiz, ...patch });

  const save = async (publish: boolean) => {
    const points = quiz.questions.reduce(
      (sum, question) => sum + (Number(question.points) || 0),
      0,
    );
    await fetch(`${apiBase()}/api/quizzes/${qid}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...quiz,
        points,
        published: publish ? true : quiz.published,
      }),
    });
    router.push(
      publish ? `/courses/${cid}/quizzes` : `/courses/${cid}/quizzes/${qid}`,
    );
  };

  const updateQuestion = (question: Question) => {
    setQuiz({
      ...quiz,
      questions: quiz.questions.map((item) =>
        item._id === question._id ? question : item,
      ),
    });
  };

  return (
    <div id="wd-quiz-editor" className="max-w-3xl">
      <div className="mb-4 flex gap-3 border-b">
        <button
          type="button"
          className={tab === "details" ? "border-b-2 border-black pb-2 font-semibold" : "pb-2"}
          onClick={() => setTab("details")}
        >
          Details
        </button>
        <button
          type="button"
          className={tab === "questions" ? "border-b-2 border-black pb-2 font-semibold" : "pb-2"}
          onClick={() => setTab("questions")}
        >
          Questions
        </button>
      </div>

      {tab === "details" ? (
        <div>
          <label className="mb-1 block text-sm" htmlFor="wd-quiz-title">Title</label>
          <input id="wd-quiz-title" className={inputClass} value={quiz.title} onChange={(event) => setField({ title: event.target.value })} />
          <label className="mb-1 block text-sm">Description</label>
          <div className="mb-3">
            <DefaultEditor value={quiz.description} onChange={(event) => setField({ description: event.target.value })} />
          </div>
          <label className="mb-1 block text-sm" htmlFor="wd-quiz-type">Quiz type</label>
          <select id="wd-quiz-type" className={inputClass} value={quiz.quizType} onChange={(event) => setField({ quizType: event.target.value })}>
            {["Graded Quiz", "Practice Quiz", "Graded Survey", "Ungraded Survey"].map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
          <label className="mb-1 block text-sm">Points</label>
          <input className={inputClass} readOnly value={quiz.questions.reduce((sum, question) => sum + (Number(question.points) || 0), 0)} />
          <label className="mb-1 block text-sm" htmlFor="wd-quiz-group">Assignment group</label>
          <select id="wd-quiz-group" className={inputClass} value={quiz.assignmentGroup} onChange={(event) => setField({ assignmentGroup: event.target.value })}>
            {["Quizzes", "Exams", "Assignments", "Project"].map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
          <label className="mb-3 flex items-center gap-2 text-sm">
            <input type="checkbox" checked={quiz.shuffleAnswers} onChange={(event) => setField({ shuffleAnswers: event.target.checked })} />
            Shuffle answers
          </label>
          <label className="mb-1 block text-sm" htmlFor="wd-quiz-time">Time limit (minutes)</label>
          <input id="wd-quiz-time" type="number" className={inputClass} value={quiz.timeLimit} onChange={(event) => setField({ timeLimit: Number(event.target.value) })} />
          <label className="mb-3 flex items-center gap-2 text-sm">
            <input type="checkbox" checked={quiz.multipleAttempts} onChange={(event) => setField({ multipleAttempts: event.target.checked })} />
            Multiple attempts
          </label>
          <label className="mb-1 block text-sm" htmlFor="wd-quiz-attempts">How many attempts</label>
          <input id="wd-quiz-attempts" type="number" className={inputClass} value={quiz.howManyAttempts} onChange={(event) => setField({ howManyAttempts: Number(event.target.value) })} />
          <label className="mb-1 block text-sm" htmlFor="wd-quiz-show">Show correct answers</label>
          <select id="wd-quiz-show" className={inputClass} value={quiz.showCorrectAnswers} onChange={(event) => setField({ showCorrectAnswers: event.target.value })}>
            {["Immediately", "After due date", "Never"].map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
          <label className="mb-1 block text-sm" htmlFor="wd-quiz-code">Access code</label>
          <input id="wd-quiz-code" className={inputClass} value={quiz.accessCode} onChange={(event) => setField({ accessCode: event.target.value })} />
          <label className="mb-3 flex items-center gap-2 text-sm">
            <input type="checkbox" checked={quiz.oneQuestionAtATime} onChange={(event) => setField({ oneQuestionAtATime: event.target.checked })} />
            One question at a time
          </label>
          <label className="mb-3 flex items-center gap-2 text-sm">
            <input type="checkbox" checked={quiz.webcamRequired} onChange={(event) => setField({ webcamRequired: event.target.checked })} />
            Webcam required
          </label>
          <label className="mb-3 flex items-center gap-2 text-sm">
            <input type="checkbox" checked={quiz.lockQuestions} onChange={(event) => setField({ lockQuestions: event.target.checked })} />
            Lock questions after answering
          </label>
          <label className="mb-1 block text-sm" htmlFor="wd-quiz-due">Due date</label>
          <input id="wd-quiz-due" type="date" className={inputClass} value={quiz.due} onChange={(event) => setField({ due: event.target.value })} />
          <label className="mb-1 block text-sm" htmlFor="wd-quiz-available">Available date</label>
          <input id="wd-quiz-available" type="date" className={inputClass} value={quiz.available} onChange={(event) => setField({ available: event.target.value })} />
          <label className="mb-1 block text-sm" htmlFor="wd-quiz-until">Until date</label>
          <input id="wd-quiz-until" type="date" className={inputClass} value={quiz.until} onChange={(event) => setField({ until: event.target.value })} />
        </div>
      ) : (
        <div>
          {quiz.questions.length === 0 && <p className="mb-3 text-neutral-600">No questions yet.</p>}
          {quiz.questions.map((question, index) => (
            <div key={question._id} className="mb-4 rounded border p-3">
              <div className="mb-2 flex items-center justify-between">
                <strong>
                  {index + 1}. {question.title} ({question.points} pts)
                </strong>
                <button type="button" className="text-sm text-red-600" onClick={() => setEditing(editing === question._id ? null : question._id)}>
                  {editing === question._id ? "Close" : "Edit"}
                </button>
              </div>
              {editing === question._id && (
                <QuestionForm
                  question={question}
                  onChange={updateQuestion}
                  onCancel={() => setEditing(null)}
                  onSave={() => setEditing(null)}
                  onDelete={() =>
                    setQuiz({
                      ...quiz,
                      questions: quiz.questions.filter((item) => item._id !== question._id),
                    })
                  }
                />
              )}
            </div>
          ))}
          <button
            type="button"
            className="rounded border px-3 py-1.5 text-sm"
            onClick={() => {
              const question = newQuestion();
              setQuiz({ ...quiz, questions: [...quiz.questions, question] });
              setEditing(question._id);
            }}
          >
            New Question
          </button>
        </div>
      )}

      <div className="mt-6 flex gap-2">
        <button type="button" className="rounded border px-3 py-1.5 text-sm" onClick={() => router.push(`/courses/${cid}/quizzes`)}>
          Cancel
        </button>
        <button type="button" className="rounded bg-neutral-800 px-3 py-1.5 text-sm text-white" onClick={() => save(false)}>
          Save
        </button>
        <button type="button" className="rounded bg-green-700 px-3 py-1.5 text-sm text-white" onClick={() => save(true)}>
          Save and Publish
        </button>
      </div>
      <p className="mt-3 text-sm">
        <Link href={`/courses/${cid}/quizzes/${qid}`}>Back to details</Link>
      </p>
    </div>
  );
}

function QuestionForm({
  question,
  onChange,
  onCancel,
  onSave,
  onDelete,
}: {
  question: Question;
  onChange: (question: Question) => void;
  onCancel: () => void;
  onSave: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="mt-2">
      <label className="mb-1 block text-sm">Question type</label>
      <select
        className={inputClass}
        value={question.type}
        onChange={(event) =>
          onChange({ ...question, type: event.target.value as Question["type"] })
        }
      >
        <option value="multiple">Multiple choice</option>
        <option value="truefalse">True / false</option>
        <option value="blank">Fill in the blank</option>
      </select>
      <label className="mb-1 block text-sm">Title</label>
      <input className={inputClass} value={question.title} onChange={(event) => onChange({ ...question, title: event.target.value })} />
      <label className="mb-1 block text-sm">Points</label>
      <input type="number" className={inputClass} value={question.points} onChange={(event) => onChange({ ...question, points: Number(event.target.value) })} />
      <label className="mb-1 block text-sm">Question</label>
      <div className="mb-3">
        <DefaultEditor value={question.question} onChange={(event) => onChange({ ...question, question: event.target.value })} />
      </div>
      {question.type === "multiple" && (
        <div className="mb-3">
          {question.choices.map((choice, index) => (
            <div key={index} className="mb-2 flex items-center gap-2">
              <input
                type="radio"
                name={`correct-${question._id}`}
                checked={choice.correct}
                onChange={() =>
                  onChange({
                    ...question,
                    choices: question.choices.map((item, itemIndex) => ({
                      ...item,
                      correct: itemIndex === index,
                    })),
                  })
                }
              />
              <textarea
                className="w-full rounded border px-2 py-1"
                value={choice.text}
                onChange={(event) => {
                  const choices = question.choices.slice();
                  choices[index] = { ...choice, text: event.target.value };
                  onChange({ ...question, choices });
                }}
              />
              <button
                type="button"
                className="text-sm text-red-600"
                onClick={() =>
                  onChange({
                    ...question,
                    choices: question.choices.filter((_, itemIndex) => itemIndex !== index),
                  })
                }
              >
                Remove
              </button>
            </div>
          ))}
          <button
            type="button"
            className="text-sm"
            onClick={() =>
              onChange({
                ...question,
                choices: [...question.choices, { text: "", correct: false }],
              })
            }
          >
            Add choice
          </button>
        </div>
      )}
      {question.type === "truefalse" && (
        <div className="mb-3 flex gap-4 text-sm">
          <label>
            <input type="radio" checked={question.correctTrue} onChange={() => onChange({ ...question, correctTrue: true })} /> True
          </label>
          <label>
            <input type="radio" checked={!question.correctTrue} onChange={() => onChange({ ...question, correctTrue: false })} /> False
          </label>
        </div>
      )}
      {question.type === "blank" && (
        <div className="mb-3">
          {question.blanks.map((blank, index) => (
            <div key={index} className="mb-2 flex gap-2">
              <input
                className="w-full rounded border px-2 py-1"
                placeholder="Possible correct answer"
                value={blank}
                onChange={(event) => {
                  const blanks = question.blanks.slice();
                  blanks[index] = event.target.value;
                  onChange({ ...question, blanks });
                }}
              />
              <button
                type="button"
                className="text-sm text-red-600"
                onClick={() =>
                  onChange({
                    ...question,
                    blanks: question.blanks.filter((_, itemIndex) => itemIndex !== index),
                  })
                }
              >
                Remove
              </button>
            </div>
          ))}
          <button type="button" className="text-sm" onClick={() => onChange({ ...question, blanks: [...question.blanks, ""] })}>
            Add answer
          </button>
        </div>
      )}
      <div className="flex gap-2">
        <button type="button" className="rounded border px-3 py-1 text-sm" onClick={onCancel}>Cancel</button>
        <button type="button" className="rounded bg-neutral-800 px-3 py-1 text-sm text-white" onClick={onSave}>Save question</button>
        <button type="button" className="rounded px-3 py-1 text-sm text-red-600" onClick={onDelete}>Delete</button>
      </div>
    </div>
  );
}
