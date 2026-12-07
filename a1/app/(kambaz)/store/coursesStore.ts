"use client";

import { create } from "zustand";
import { apiBase } from "../client";
import coursesJson from "../database/courses.json";

export type Course = (typeof coursesJson)[number];

const emptyCourse: Course = {
  _id: "0",
  name: "New Course",
  number: "New Number",
  startDate: "2023-09-10",
  endDate: "2023-12-15",
  department: "D123",
  credits: 4,
  description: "New Description",
  image: "/images/reactjs.jpg",
};

type CoursesStore = {
  courses: Course[];
  loadCourses: () => Promise<void>;
  addCourse: (course: Course) => void;
  deleteCourse: (courseId: string) => void;
  updateCourse: (course: Course) => void;
};

export const useCoursesStore = create<CoursesStore>((set) => ({
  courses: coursesJson,
  loadCourses: async () => {
    const base = apiBase();
    if (!base) return;
    const response = await fetch(`${base}/api/courses`);
    if (!response.ok) return;
    const data = (await response.json()) as Course[];
    if (Array.isArray(data)) set({ courses: data });
  },
  addCourse: (course) => {
    const created = { ...emptyCourse, ...course, _id: crypto.randomUUID() };
    set((state) => ({ courses: [...state.courses, created] }));
    const base = apiBase();
    if (!base) return;
    fetch(`${base}/api/courses`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(created),
    }).catch(() => {});
  },
  deleteCourse: (courseId) => {
    set((state) => ({
      courses: state.courses.filter((course) => course._id !== courseId),
    }));
    const base = apiBase();
    if (!base) return;
    fetch(`${base}/api/courses/${courseId}`, { method: "DELETE" }).catch(
      () => {},
    );
  },
  updateCourse: (course) => {
    set((state) => ({
      courses: state.courses.map((c) => (c._id === course._id ? course : c)),
    }));
    const base = apiBase();
    if (!base) return;
    fetch(`${base}/api/courses/${course._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(course),
    }).catch(() => {});
  },
}));

export { emptyCourse };
