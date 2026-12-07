export type Choice = { text: string; correct: boolean };

export type Question = {
  _id: string;
  type: "multiple" | "truefalse" | "blank";
  title: string;
  points: number;
  question: string;
  choices: Choice[];
  correctTrue: boolean;
  blanks: string[];
};

export type Quiz = {
  _id: string;
  title: string;
  description: string;
  course: string;
  published: boolean;
  quizType: string;
  assignmentGroup: string;
  points: number;
  shuffleAnswers: boolean;
  timeLimit: number;
  multipleAttempts: boolean;
  howManyAttempts: number;
  showCorrectAnswers: string;
  accessCode: string;
  oneQuestionAtATime: boolean;
  webcamRequired: boolean;
  lockQuestions: boolean;
  due: string;
  available: string;
  until: string;
  questions: Question[];
};

export type Attempt = {
  _id: string;
  quiz: string;
  user: string;
  score: number;
  possible: number;
  submittedAt: string;
  answers: { questionId: string; value: string; correct: boolean }[];
};

export function newQuestion(): Question {
  return {
    _id: crypto.randomUUID(),
    type: "multiple",
    title: "New Question",
    points: 1,
    question: "",
    choices: [
      { text: "Answer 1", correct: true },
      { text: "Answer 2", correct: false },
    ],
    correctTrue: true,
    blanks: [""],
  };
}

export function availability(quiz: Quiz) {
  const now = Date.now();
  const from = quiz.available ? Date.parse(quiz.available) : NaN;
  const until = quiz.until ? Date.parse(quiz.until) : NaN;
  if (!Number.isNaN(until) && now > until) return "Closed";
  if (!Number.isNaN(from) && now < from) return `Not available until ${quiz.available}`;
  return "Available";
}

export function isFaculty(role?: string) {
  return role === "FACULTY" || role === "ADMIN";
}
