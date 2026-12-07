"use client";

import { create } from "zustand";
import { apiBase } from "../client";
import modulesJson from "../database/modules.json";

export type Lesson = {
  _id: string;
  name: string;
  description: string;
  module: string;
};

export type CourseModule = {
  _id: string;
  name: string;
  description: string;
  course: string;
  lessons?: Lesson[];
  editing?: boolean;
};

type ModulesStore = {
  modules: CourseModule[];
  loadModules: (courseId: string) => Promise<void>;
  addModule: (module: { name: string; course: string }) => void;
  deleteModule: (moduleId: string) => void;
  updateModule: (module: CourseModule) => void;
  editModule: (moduleId: string) => void;
};

export const useModulesStore = create<ModulesStore>((set) => ({
  modules: modulesJson as CourseModule[],
  loadModules: async (courseId) => {
    const base = apiBase();
    if (!base) return;
    const response = await fetch(`${base}/api/courses/${courseId}/modules`);
    if (!response.ok) return;
    const data = (await response.json()) as CourseModule[];
    if (!Array.isArray(data)) return;
    set((state) => ({
      modules: [
        ...state.modules.filter((item) => item.course !== courseId),
        ...data,
      ],
    }));
  },
  addModule: (module) => {
    const created: CourseModule = {
      _id: crypto.randomUUID(),
      name: module.name,
      description: "",
      course: module.course,
      lessons: [],
    };
    set((state) => ({ modules: [...state.modules, created] }));
    const base = apiBase();
    if (!base) return;
    fetch(`${base}/api/courses/${module.course}/modules`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(created),
    }).catch(() => {});
  },
  deleteModule: (moduleId) => {
    set((state) => ({
      modules: state.modules.filter((m) => m._id !== moduleId),
    }));
    const base = apiBase();
    if (!base) return;
    fetch(`${base}/api/modules/${moduleId}`, { method: "DELETE" }).catch(
      () => {},
    );
  },
  updateModule: (module) => {
    set((state) => ({
      modules: state.modules.map((m) => (m._id === module._id ? module : m)),
    }));
    const base = apiBase();
    if (!base) return;
    fetch(`${base}/api/modules/${module._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(module),
    }).catch(() => {});
  },
  editModule: (moduleId) =>
    set((state) => ({
      modules: state.modules.map((m) =>
        m._id === moduleId ? { ...m, editing: true } : m,
      ),
    })),
}));
