import fs from "fs";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";
import { usingMongo } from "./db.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbDir = path.join(__dirname, "../a1/app/(kambaz)/database");

const readJson = (name) =>
  JSON.parse(fs.readFileSync(path.join(dbDir, name), "utf8"));

const courseSchema = new mongoose.Schema(
  { _id: String, name: String },
  { strict: false, versionKey: false },
);
const moduleSchema = new mongoose.Schema(
  { _id: String, name: String, course: String },
  { strict: false, versionKey: false },
);
const userSchema = new mongoose.Schema(
  {
    _id: String,
    username: String,
    password: String,
    firstName: String,
    lastName: String,
    email: String,
    role: String,
  },
  { strict: false, versionKey: false },
);
const enrollmentSchema = new mongoose.Schema(
  { _id: String, user: String, course: String },
  { strict: false, versionKey: false },
);
const assignmentSchema = new mongoose.Schema(
  { _id: String, title: String, course: String },
  { strict: false, versionKey: false },
);
const todoSchema = new mongoose.Schema(
  {
    title: String,
    description: String,
    completed: { type: Boolean, default: false },
  },
  { versionKey: false },
);

const CourseModel = mongoose.model("Course", courseSchema);
const ModuleModel = mongoose.model("Module", moduleSchema);
const UserModel = mongoose.model("User", userSchema);
const EnrollmentModel = mongoose.model("Enrollment", enrollmentSchema);
const AssignmentModel = mongoose.model("Assignment", assignmentSchema);
const TodoModel = mongoose.model("Lab6Todo", todoSchema);
const quizSchema = new mongoose.Schema(
  { _id: String, title: String, course: String, questions: { type: Array, default: [] } },
  { strict: false, versionKey: false },
);
const attemptSchema = new mongoose.Schema(
  { _id: String, quiz: String, user: String, course: String, answers: { type: Array, default: [] } },
  { strict: false, versionKey: false },
);
const QuizModel = mongoose.model("Quiz", quizSchema);
const AttemptModel = mongoose.model("Attempt", attemptSchema);

let courses = readJson("courses.json");
let modules = readJson("modules.json");
let users = readJson("users.json");
let enrollments = readJson("enrollments.json");
let assignments = readJson("assignments.json");
let quizzes = [];
let attempts = [];
let todos = [
  {
    _id: "1",
    title: "Learn MongoDB",
    completed: false,
    description: "Install Compass and create the kambaz database",
  },
  {
    _id: "2",
    title: "Write a Mongoose schema",
    completed: true,
    description: "Describe the users collection",
  },
];

const newId = () => `${Date.now()}${Math.floor(Math.random() * 1000)}`;

const withoutId = (body) => {
  const copy = { ...(body ?? {}) };
  delete copy._id;
  if (copy.completed === "true") copy.completed = true;
  if (copy.completed === "false") copy.completed = false;
  return copy;
};

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export async function seed() {
  if (!usingMongo()) return;
  if ((await CourseModel.countDocuments()) === 0) {
    await CourseModel.insertMany(readJson("courses.json"));
  }
  if ((await ModuleModel.countDocuments()) === 0) {
    await ModuleModel.insertMany(readJson("modules.json"));
  }
  if ((await UserModel.countDocuments()) === 0) {
    await UserModel.insertMany(readJson("users.json"));
  }
  if ((await EnrollmentModel.countDocuments()) === 0) {
    await EnrollmentModel.insertMany(readJson("enrollments.json"));
  }
  if ((await AssignmentModel.countDocuments()) === 0) {
    await AssignmentModel.insertMany(readJson("assignments.json"));
  }
  if ((await TodoModel.countDocuments()) === 0) {
    await TodoModel.insertMany(
      todos.map(({ title, description, completed }) => ({
        title,
        description,
        completed,
      })),
    );
  }
}

export async function listCourses() {
  if (usingMongo()) return CourseModel.find().lean();
  return courses;
}

export async function createCourse(body) {
  const course = { ...body, _id: body?._id || newId() };
  if (usingMongo()) return (await CourseModel.create(course)).toObject();
  courses = [...courses, course];
  return course;
}

export async function updateCourse(id, body) {
  const patch = withoutId(body);
  if (usingMongo()) {
    return CourseModel.findByIdAndUpdate(id, patch, { new: true }).lean();
  }
  courses = courses.map((course) =>
    course._id === id ? { ...course, ...patch, _id: id } : course,
  );
  return courses.find((course) => course._id === id) ?? {};
}

export async function deleteCourse(id) {
  if (usingMongo()) {
    await CourseModel.findByIdAndDelete(id);
    await ModuleModel.deleteMany({ course: id });
    await EnrollmentModel.deleteMany({ course: id });
    await AssignmentModel.deleteMany({ course: id });
    return;
  }
  courses = courses.filter((course) => course._id !== id);
  modules = modules.filter((item) => item.course !== id);
  enrollments = enrollments.filter((item) => item.course !== id);
  assignments = assignments.filter((item) => item.course !== id);
}

export async function listModules(courseId) {
  if (usingMongo()) return ModuleModel.find({ course: courseId }).lean();
  return modules.filter((item) => item.course === courseId);
}

export async function createModule(courseId, body) {
  const module = {
    ...body,
    _id: body?._id || newId(),
    name: body?.name || "New Module",
    description: body?.description || "",
    course: courseId,
    lessons: body?.lessons || [],
  };
  if (usingMongo()) return (await ModuleModel.create(module)).toObject();
  modules = [...modules, module];
  return module;
}

export async function updateModule(id, body) {
  const patch = withoutId(body);
  if (usingMongo()) {
    return ModuleModel.findByIdAndUpdate(id, patch, { new: true }).lean();
  }
  modules = modules.map((item) =>
    item._id === id ? { ...item, ...patch, _id: id } : item,
  );
  return modules.find((item) => item._id === id) ?? {};
}

export async function deleteModule(id) {
  if (usingMongo()) {
    await ModuleModel.findByIdAndDelete(id);
    return;
  }
  modules = modules.filter((item) => item._id !== id);
}

export async function listAssignments(courseId) {
  if (usingMongo()) return AssignmentModel.find({ course: courseId }).lean();
  return assignments.filter((item) => item.course === courseId);
}

export async function createAssignment(courseId, body) {
  const assignment = {
    ...body,
    _id: body?._id || newId(),
    title: body?.title || "New Assignment",
    course: courseId,
  };
  if (usingMongo()) return (await AssignmentModel.create(assignment)).toObject();
  assignments = [...assignments, assignment];
  return assignment;
}

export async function updateAssignment(id, body) {
  const patch = withoutId(body);
  if (usingMongo()) {
    return AssignmentModel.findByIdAndUpdate(id, patch, { new: true }).lean();
  }
  assignments = assignments.map((item) =>
    item._id === id ? { ...item, ...patch, _id: id } : item,
  );
  return assignments.find((item) => item._id === id) ?? {};
}

export async function deleteAssignment(id) {
  if (usingMongo()) {
    await AssignmentModel.findByIdAndDelete(id);
    return;
  }
  assignments = assignments.filter((item) => item._id !== id);
}

function userQuery(role, name) {
  const query = {};
  if (role) query.role = new RegExp(`^${escapeRegExp(role)}$`, "i");
  if (name) {
    const pattern = new RegExp(escapeRegExp(name), "i");
    query.$or = [{ firstName: pattern }, { lastName: pattern }];
  }
  return query;
}

export async function listUsers(role, name) {
  if (usingMongo()) return UserModel.find(userQuery(role, name)).lean();
  return users.filter((user) => {
    if (role && user.role?.toLowerCase() !== role.toLowerCase()) return false;
    if (!name) return true;
    const needle = name.toLowerCase();
    return (
      user.firstName?.toLowerCase().includes(needle) ||
      user.lastName?.toLowerCase().includes(needle)
    );
  });
}

export async function getUser(id) {
  if (usingMongo()) return UserModel.findById(id).lean();
  return users.find((user) => user._id === id) ?? null;
}

export async function createUser(body) {
  const username = body?.username;
  if (username) {
    const existing = usingMongo()
      ? await UserModel.findOne({ username }).lean()
      : users.find((user) => user.username === username);
    if (existing) return { created: false, user: existing };
  }
  const user = {
    ...body,
    _id: body?._id || newId(),
    role: body?.role || "STUDENT",
  };
  if (usingMongo()) {
    return { created: true, user: (await UserModel.create(user)).toObject() };
  }
  users = [...users, user];
  return { created: true, user };
}

export async function updateUser(id, body) {
  const patch = withoutId(body);
  if (usingMongo()) {
    return UserModel.findByIdAndUpdate(id, patch, { new: true }).lean();
  }
  users = users.map((user) =>
    user._id === id ? { ...user, ...patch, _id: id } : user,
  );
  return users.find((user) => user._id === id) ?? {};
}

export async function deleteUser(id) {
  if (usingMongo()) {
    await UserModel.findByIdAndDelete(id);
    await EnrollmentModel.deleteMany({ user: id });
    return;
  }
  users = users.filter((user) => user._id !== id);
  enrollments = enrollments.filter((item) => item.user !== id);
}

export async function signin(username, password) {
  if (usingMongo()) return UserModel.findOne({ username, password }).lean();
  return (
    users.find(
      (user) => user.username === username && user.password === password,
    ) ?? null
  );
}

export async function enroll(userId, courseId) {
  if (!userId || !courseId) return null;
  if (usingMongo()) {
    const existing = await EnrollmentModel.findOne({
      user: userId,
      course: courseId,
    }).lean();
    if (existing) return existing;
    return (
      await EnrollmentModel.create({ _id: newId(), user: userId, course: courseId })
    ).toObject();
  }
  const existing = enrollments.find(
    (item) => item.user === userId && item.course === courseId,
  );
  if (existing) return existing;
  const enrollment = { _id: newId(), user: userId, course: courseId };
  enrollments = [...enrollments, enrollment];
  return enrollment;
}

export async function unenroll(userId, courseId) {
  if (usingMongo()) {
    await EnrollmentModel.deleteMany({ user: userId, course: courseId });
    return;
  }
  enrollments = enrollments.filter(
    (item) => !(item.user === userId && item.course === courseId),
  );
}

export async function usersInCourse(courseId) {
  if (usingMongo()) {
    const rows = await EnrollmentModel.find({ course: courseId }).lean();
    const ids = rows.map((row) => row.user);
    return UserModel.find({ _id: { $in: ids } }).lean();
  }
  const ids = enrollments
    .filter((item) => item.course === courseId)
    .map((item) => item.user);
  return users.filter((user) => ids.includes(user._id));
}

export async function listTodos(completed) {
  if (usingMongo()) {
    const query = {};
    if (completed === "true") query.completed = true;
    if (completed === "false") query.completed = false;
    const rows = await TodoModel.find(query).lean();
    return rows.map((row) => ({ ...row, _id: String(row._id) }));
  }
  if (completed === "true") return todos.filter((todo) => todo.completed);
  if (completed === "false") return todos.filter((todo) => !todo.completed);
  return todos;
}

export async function getTodo(id) {
  if (usingMongo()) {
    const row = await TodoModel.findById(id).lean();
    return row ? { ...row, _id: String(row._id) } : null;
  }
  return todos.find((todo) => String(todo._id) === String(id)) ?? null;
}

export async function createTodo(body) {
  const todo = {
    title: body?.title || "New Todo",
    description: body?.description || "",
    completed: body?.completed === true || body?.completed === "true",
  };
  if (usingMongo()) {
    const row = (await TodoModel.create(todo)).toObject();
    return { ...row, _id: String(row._id) };
  }
  const saved = { ...todo, _id: newId() };
  todos = [...todos, saved];
  return saved;
}

export async function updateTodo(id, body) {
  const patch = withoutId(body);
  if (usingMongo()) {
    const row = await TodoModel.findByIdAndUpdate(id, patch, { new: true }).lean();
    return row ? { ...row, _id: String(row._id) } : null;
  }
  todos = todos.map((todo) =>
    String(todo._id) === String(id) ? { ...todo, ...patch, _id: todo._id } : todo,
  );
  return todos.find((todo) => String(todo._id) === String(id)) ?? null;
}

export async function deleteTodo(id) {
  if (usingMongo()) {
    await TodoModel.findByIdAndDelete(id);
    return;
  }
  todos = todos.filter((todo) => String(todo._id) !== String(id));
}

const blankQuiz = (courseId) => ({
  _id: newId(),
  title: "Unnamed Quiz",
  description: "",
  course: courseId,
  published: false,
  quizType: "Graded Quiz",
  assignmentGroup: "Quizzes",
  points: 0,
  shuffleAnswers: true,
  timeLimit: 20,
  multipleAttempts: false,
  howManyAttempts: 1,
  showCorrectAnswers: "Immediately",
  accessCode: "",
  oneQuestionAtATime: true,
  webcamRequired: false,
  lockQuestions: false,
  due: "",
  available: "",
  until: "",
  questions: [],
});

const pointsOf = (quiz) =>
  (quiz.questions || []).reduce((sum, question) => sum + (Number(question.points) || 0), 0);

export function gradeQuiz(quiz, answers) {
  let score = 0;
  const graded = (quiz.questions || []).map((question) => {
    const points = Number(question.points) || 0;
    const given = (answers || []).find((item) => item.questionId === question._id);
    const value = given?.value ?? "";
    let correct = false;
    if (question.type === "truefalse") {
      correct = String(value) === String(Boolean(question.correctTrue));
    } else if (question.type === "blank") {
      const accepted = (question.blanks || []).map((item) =>
        String(item).trim().toLowerCase(),
      );
      correct = accepted.includes(String(value).trim().toLowerCase());
    } else {
      const right = (question.choices || []).find((choice) => choice.correct);
      correct = Boolean(right) && String(value) === String(right.text);
    }
    if (correct) score += points;
    return { questionId: question._id, value, correct };
  });
  return { score, possible: pointsOf(quiz), graded };
}

export async function listQuizzes(courseId) {
  const rows = usingMongo()
    ? await QuizModel.find({ course: courseId }).lean()
    : quizzes.filter((quiz) => quiz.course === courseId);
  return rows.map((quiz) => ({ ...quiz, points: pointsOf(quiz) }));
}

export async function getQuiz(id) {
  const quiz = usingMongo()
    ? await QuizModel.findById(id).lean()
    : quizzes.find((item) => item._id === id);
  if (!quiz) return null;
  return { ...quiz, points: pointsOf(quiz) };
}

export async function createQuiz(courseId) {
  const quiz = blankQuiz(courseId);
  if (usingMongo()) return (await QuizModel.create(quiz)).toObject();
  quizzes = [...quizzes, quiz];
  return quiz;
}

export async function updateQuiz(id, body) {
  const patch = withoutId(body);
  if (Array.isArray(patch.questions)) patch.points = pointsOf({ questions: patch.questions });
  if (usingMongo()) {
    return QuizModel.findByIdAndUpdate(id, patch, { new: true }).lean();
  }
  quizzes = quizzes.map((quiz) =>
    quiz._id === id ? { ...quiz, ...patch, _id: id } : quiz,
  );
  return quizzes.find((quiz) => quiz._id === id) ?? null;
}

export async function deleteQuiz(id) {
  if (usingMongo()) {
    await QuizModel.findByIdAndDelete(id);
    await AttemptModel.deleteMany({ quiz: id });
    return;
  }
  quizzes = quizzes.filter((quiz) => quiz._id !== id);
  attempts = attempts.filter((attempt) => attempt.quiz !== id);
}

export async function listAttempts(quizId, userId) {
  const rows = usingMongo()
    ? await AttemptModel.find({ quiz: quizId, user: userId }).lean()
    : attempts.filter((attempt) => attempt.quiz === quizId && attempt.user === userId);
  return rows.sort((a, b) => String(b.submittedAt).localeCompare(String(a.submittedAt)));
}

export async function createAttempt(quizId, body) {
  const quiz = await getQuiz(quizId);
  if (!quiz) return { error: "Quiz not found" };
  const previous = await listAttempts(quizId, body.user);
  const allowed = quiz.multipleAttempts ? Number(quiz.howManyAttempts) || 1 : 1;
  if (previous.length >= allowed) return { error: "No attempts remaining" };
  const result = gradeQuiz(quiz, body.answers || []);
  const attempt = {
    _id: newId(),
    quiz: quizId,
    course: quiz.course,
    user: body.user,
    score: result.score,
    possible: result.possible,
    answers: result.graded,
    submittedAt: new Date().toISOString(),
  };
  if (usingMongo()) return { attempt: (await AttemptModel.create(attempt)).toObject() };
  attempts = [...attempts, attempt];
  return { attempt };
}

export async function coursesForUser(userId) {
  if (usingMongo()) {
    const rows = await EnrollmentModel.find({ user: userId }).lean();
    const ids = rows.map((row) => row.course);
    return CourseModel.find({ _id: { $in: ids } }).lean();
  }
  const ids = enrollments.filter((item) => item.user === userId).map((item) => item.course);
  return courses.filter((course) => ids.includes(course._id));
}
