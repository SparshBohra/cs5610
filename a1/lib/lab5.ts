export const assignment = {
  id: 1,
  title: "NodeJS Assignment",
  description: "Create a NodeJS server with ExpressJS",
  due: "2021-10-05",
  completed: false,
  score: 0,
};

export const labModule = {
  id: "M101",
  name: "Introduction to Rocket Propulsion",
  description: "Basic principles of rocket propulsion.",
  course: "RS101",
};

export const todos = [
  { id: 1, title: "Task 1", completed: false, description: "First todo" },
  { id: 2, title: "Task 2", completed: true, description: "Second todo" },
  { id: 3, title: "Task 3", completed: false, description: "Third todo" },
  { id: 4, title: "Task 4", completed: true, description: "Fourth todo" },
];

export function calc(operation: string, a: number, b: number) {
  if (operation === "add") return a + b;
  if (operation === "subtract") return a - b;
  if (operation === "multiply") return a * b;
  if (operation === "divide") return a / b;
  return 0;
}
