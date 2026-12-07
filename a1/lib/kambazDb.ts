import coursesSeed from "../app/(kambaz)/database/courses.json";
import modulesSeed from "../app/(kambaz)/database/modules.json";

export type Course = (typeof coursesSeed)[number];
export type CourseModule = (typeof modulesSeed)[number];

let courses: Course[] = structuredClone(coursesSeed);
let modules: CourseModule[] = structuredClone(modulesSeed);

export function listCourses() {
  return courses;
}

export function createCourse(body: Partial<Course>) {
  const course = {
    ...coursesSeed[0],
    ...body,
    _id: body._id || String(Date.now()),
  } as Course;
  courses = [...courses, course];
  return course;
}

export function updateCourse(id: string, body: Partial<Course>) {
  courses = courses.map((course) =>
    course._id === id ? ({ ...course, ...body, _id: id } as Course) : course,
  );
  return courses.find((course) => course._id === id);
}

export function deleteCourse(id: string) {
  courses = courses.filter((course) => course._id !== id);
}

export function modulesForCourse(courseId: string) {
  return modules.filter((item) => item.course === courseId);
}

export function createModule(
  courseId: string,
  body: { _id?: string; name?: string; description?: string },
) {
  const created = {
    _id: body._id || String(Date.now()),
    name: body.name || "New Module",
    description: body.description || "",
    course: courseId,
    lessons: [],
  };
  modules = [...modules, created as CourseModule];
  return created;
}

export function updateModule(id: string, body: { name?: string; description?: string }) {
  modules = modules.map((item) =>
    item._id === id ? { ...item, ...body, _id: id } : item,
  );
  return modules.find((item) => item._id === id);
}

export function deleteModule(id: string) {
  modules = modules.filter((item) => item._id !== id);
}
