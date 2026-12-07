// Node server for Lab 5 and the Kambaz course / module APIs.
import cors from "cors";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbDir = path.join(__dirname, "../a1/app/(kambaz)/database");

const readJson = (name) =>
  JSON.parse(fs.readFileSync(path.join(dbDir, name), "utf8"));

let courses = readJson("courses.json");
let modules = readJson("modules.json");

const assignment = {
  id: 1,
  title: "NodeJS Assignment",
  description: "Create a NodeJS server with ExpressJS",
  due: "2021-10-05",
  completed: false,
  score: 0,
};

const mod = {
  id: "M101",
  name: "Introduction to Rocket Propulsion",
  description: "Basic principles of rocket propulsion.",
  course: "RS101",
};

let todos = [
  { id: 1, title: "Task 1", completed: false, description: "First todo" },
  { id: 2, title: "Task 2", completed: true, description: "Second todo" },
  { id: 3, title: "Task 3", completed: false, description: "Third todo" },
  { id: 4, title: "Task 4", completed: true, description: "Fourth todo" },
];

const num = (value) => Number(value);

const calc = (operation, a, b) => {
  if (operation === "add") return a + b;
  if (operation === "subtract") return a - b;
  if (operation === "multiply") return a * b;
  if (operation === "divide") return a / b;
  return 0;
};

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Kambaz Node Server");
});

app.get("/lab5/welcome", (req, res) => {
  res.send("Welcome to Lab 5");
});

app.get("/lab5/add/:a/:b", (req, res) => {
  res.send(String(num(req.params.a) + num(req.params.b)));
});

app.get("/lab5/subtract/:a/:b", (req, res) => {
  res.send(String(num(req.params.a) - num(req.params.b)));
});

app.get("/lab5/multiply/:a/:b", (req, res) => {
  res.send(String(num(req.params.a) * num(req.params.b)));
});

app.get("/lab5/divide/:a/:b", (req, res) => {
  res.send(String(num(req.params.a) / num(req.params.b)));
});

app.get("/lab5/calculator", (req, res) => {
  const { a, b, operation } = req.query;
  res.send(String(calc(String(operation), num(a), num(b))));
});

app.get("/lab5/assignment", (req, res) => {
  res.json(assignment);
});

app.get("/lab5/assignment/title", (req, res) => {
  res.json(assignment.title);
});

app.get("/lab5/module", (req, res) => {
  res.json(mod);
});

app.get("/lab5/module/name", (req, res) => {
  res.json(mod.name);
});

app.get("/lab5/todos", (req, res) => {
  const { completed } = req.query;
  if (completed === undefined) {
    res.json(todos);
    return;
  }
  const want = completed === "true";
  res.json(todos.filter((todo) => todo.completed === want));
});

app.get("/lab5/todos/:id", (req, res) => {
  const todo = todos.find((item) => String(item.id) === req.params.id);
  if (!todo) {
    res.status(404).send("Todo not found");
    return;
  }
  res.json(todo);
});

app.get("/api/courses", (req, res) => {
  res.json(courses);
});

app.post("/api/courses", (req, res) => {
  const course = { ...req.body, _id: req.body?._id || String(Date.now()) };
  courses = [...courses, course];
  res.json(course);
});

app.put("/api/courses/:id", (req, res) => {
  courses = courses.map((course) =>
    course._id === req.params.id ? { ...course, ...req.body } : course,
  );
  const updated = courses.find((course) => course._id === req.params.id);
  res.json(updated ?? {});
});

app.delete("/api/courses/:id", (req, res) => {
  courses = courses.filter((course) => course._id !== req.params.id);
  res.sendStatus(200);
});

app.get("/api/courses/:courseId/modules", (req, res) => {
  res.json(modules.filter((item) => item.course === req.params.courseId));
});

app.post("/api/courses/:courseId/modules", (req, res) => {
  const module = {
    _id: req.body?._id || String(Date.now()),
    name: req.body?.name || "New Module",
    description: req.body?.description || "",
    course: req.params.courseId,
    lessons: req.body?.lessons || [],
  };
  modules = [...modules, module];
  res.json(module);
});

app.put("/api/modules/:id", (req, res) => {
  modules = modules.map((item) =>
    item._id === req.params.id ? { ...item, ...req.body } : item,
  );
  const updated = modules.find((item) => item._id === req.params.id);
  res.json(updated ?? {});
});

app.delete("/api/modules/:id", (req, res) => {
  modules = modules.filter((item) => item._id !== req.params.id);
  res.sendStatus(200);
});

const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`Kambaz server listening on ${port}`);
});
