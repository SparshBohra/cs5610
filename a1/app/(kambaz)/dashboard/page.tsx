"use client";

import { useEffect, useState } from "react";
import CourseCard from "./CourseCard";
import { apiBase } from "../client";
import { useAccountContext } from "../account/AccountContext";
import { isFaculty } from "../courses/[cid]/quizzes/types";
import {
  emptyCourse,
  useCoursesStore,
  type Course,
} from "../store/coursesStore";

export default function Dashboard() {
  const courses = useCoursesStore((state) => state.courses);
  const loadCourses = useCoursesStore((state) => state.loadCourses);
  const addCourse = useCoursesStore((state) => state.addCourse);
  const updateCourse = useCoursesStore((state) => state.updateCourse);
  const [course, setCourse] = useState<Course>(emptyCourse);
  const { currentUser } = useAccountContext();
  const faculty = !currentUser || isFaculty(currentUser.role);
  const [mine, setMine] = useState<Course[] | null>(null);
  const [catalog, setCatalog] = useState<Course[]>([]);

  const loadMine = async () => {
    if (!currentUser || faculty) return;
    const base = apiBase();
    const [enrolledResponse, allResponse] = await Promise.all([
      fetch(`${base}/api/users/${currentUser._id}/courses`),
      fetch(`${base}/api/courses`),
    ]);
    if (enrolledResponse.ok) setMine(await enrolledResponse.json());
    if (allResponse.ok) setCatalog(await allResponse.json());
  };

  useEffect(() => {
    loadCourses().catch(() => {});
    loadMine().catch(() => {});
  }, [loadCourses, currentUser?._id]);

  const shown = mine ?? courses;

  return (
    <div id="wd-dashboard">
      <h1 id="wd-dashboard-title" className="mb-2 text-3xl font-normal">
        Dashboard
      </h1>
      <hr className="mb-4" />
      {faculty && (
      <>
      <h5 className="flex flex-wrap items-center gap-2">
        New Course
        <button
          type="button"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
          id="wd-add-new-course-click"
          onClick={() => addCourse(course)}
        >
          Add
        </button>
        <button
          type="button"
          className="rounded bg-yellow-400 px-3 py-1.5 text-sm font-medium"
          id="wd-update-course-click"
          onClick={() => updateCourse(course)}
        >
          Update
        </button>
      </h5>
      <input
        className="mb-2 mt-2 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
        value={course.name}
        onChange={(e) => setCourse({ ...course, name: e.target.value })}
        id="wd-course-name"
      />
      <textarea
        className="mb-2 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
        rows={3}
        value={course.description}
        onChange={(e) =>
          setCourse({ ...course, description: e.target.value })
        }
        id="wd-course-description"
      />
      <input
        className="mb-2 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
        value={course.number}
        onChange={(e) => setCourse({ ...course, number: e.target.value })}
        id="wd-course-number"
      />
      <input
        type="date"
        className="mb-3 block rounded border border-neutral-300 px-3 py-1.5"
        value={course.startDate}
        onChange={(e) => setCourse({ ...course, startDate: e.target.value })}
        id="wd-course-start-date"
      />
      <hr className="mb-4" />
      </>
      )}
      {!faculty && currentUser && (
        <div className="mb-6">
          <h2 className="mb-2 text-xl">Enroll in a course</h2>
          <ul className="m-0 list-none p-0">
            {catalog
              .filter((item) => !shown.some((mineCourse) => mineCourse._id === item._id))
              .map((item) => (
                <li key={item._id} className="mb-2 flex items-center gap-3">
                  <span>{item.name}</span>
                  <button
                    type="button"
                    className="rounded bg-red-600 px-2 py-1 text-sm text-white"
                    onClick={async () => {
                      await fetch(
                        `${apiBase()}/api/users/${currentUser._id}/courses/${item._id}`,
                        { method: "POST" },
                      );
                      await loadMine();
                    }}
                  >
                    Enroll
                  </button>
                </li>
              ))}
          </ul>
        </div>
      )}
      <h2 id="wd-dashboard-published" className="mb-4 text-xl font-semibold">
        Published Courses ({shown.length})
      </h2>
      <hr className="mb-6" />
      <div
        id="wd-dashboard-courses"
        className="grid w-full grid-cols-1 items-stretch gap-6 md:grid-cols-3"
      >
        {shown.map((c) => (
          <CourseCard key={c._id} course={c} onEdit={() => setCourse(c)} />
        ))}
      </div>
    </div>
  );
}
