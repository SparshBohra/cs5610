"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAccountContext } from "../../../../account/AccountContext";
import { useCoursesStore } from "../../../../store/coursesStore";
import { loadBoard, request } from "../api";
import PazzaBar from "../PazzaBar";
import { isInstructor, type Folder } from "../types";

export default function ManageFolders() {
  const { cid } = useParams<{ cid: string }>();
  const { currentUser, ready } = useAccountContext();
  const course = useCoursesStore((state) => state.courses.find((item) => item._id === cid));
  const [folders, setFolders] = useState<Folder[]>([]);
  const [name, setName] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!ready || !currentUser || !isInstructor(currentUser.role)) return;
    loadBoard(cid, currentUser._id, currentUser.role)
      .then((board) => setFolders(board.folders))
      .catch((caught: unknown) => {
        setError(caught instanceof Error ? caught.message : "Could not load folders");
      });
  }, [ready, currentUser, cid]);

  if (!ready) return <p>Loading Pazza...</p>;
  if (!currentUser) {
    return (
      <p>
        <Link href="/account/signin" className="text-red-600">
          Sign in
        </Link>{" "}
        to manage Pazza.
      </p>
    );
  }

  const faculty = isInstructor(currentUser.role);
  const courseName = course?.name || cid;
  const userName = `${currentUser.firstName} ${currentUser.lastName}`;

  const addFolder = async () => {
    setError("");
    try {
      const folder = await request<Folder>(`/api/courses/${cid}/pazza/folders`, "POST", {
        name,
        role: currentUser.role,
      });
      setFolders([...folders, folder]);
      setName("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not add folder");
    }
  };

  const saveName = async (folder: Folder) => {
    setError("");
    try {
      const updated = await request<Folder>(`/api/pazza/folders/${folder._id}`, "PUT", {
        name: draft,
        role: currentUser.role,
      });
      setFolders(folders.map((item) => (item._id === folder._id ? updated : item)));
      setEditingId(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not rename folder");
    }
  };

  const removeSelected = async () => {
    setError("");
    try {
      await request("/api/pazza/folders", "DELETE", {
        ids: selected,
        role: currentUser.role,
      });
      setFolders(folders.filter((folder) => !selected.includes(folder._id)));
      setSelected([]);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not delete folders");
    }
  };

  return (
    <div className="overflow-hidden rounded border border-neutral-300 bg-white">
      <PazzaBar
        cid={cid}
        courseName={courseName}
        userName={userName}
        active="manage"
        faculty={faculty}
      />
      <div className="p-4">
        <h1 className="mb-4 text-2xl font-semibold">Manage Folders</h1>
        {!faculty ? (
          <p>Only instructors can manage the class.</p>
        ) : (
          <>
            <div className="mb-4 flex gap-2">
              <label className="sr-only" htmlFor="pazza-new-folder">
                New folder
              </label>
              <input
                id="pazza-new-folder"
                value={name}
                placeholder="New folder name"
                onChange={(event) => setName(event.target.value)}
                className="rounded border border-neutral-300 px-3 py-1.5"
              />
              <button type="button" onClick={addFolder} className="rounded bg-red-700 px-3 py-1.5 text-white">
                Add Folder
              </button>
            </div>
            <ul className="mb-4 space-y-2">
              {folders.map((folder) => (
                <li key={folder._id} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    aria-label={`Select ${folder.name}`}
                    checked={selected.includes(folder._id)}
                    onChange={() =>
                      setSelected(
                        selected.includes(folder._id)
                          ? selected.filter((id) => id !== folder._id)
                          : [...selected, folder._id],
                      )
                    }
                  />
                  {editingId === folder._id ? (
                    <>
                      <input
                        value={draft}
                        aria-label={`Folder name ${folder.name}`}
                        onChange={(event) => setDraft(event.target.value)}
                        className="rounded border border-neutral-300 px-2 py-1"
                      />
                      <button type="button" className="text-red-700" onClick={() => saveName(folder)}>
                        Save
                      </button>
                      <button type="button" onClick={() => setEditingId(null)}>
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <span>{folder.name}</span>
                      <button
                        type="button"
                        className="text-red-700"
                        onClick={() => {
                          setEditingId(folder._id);
                          setDraft(folder.name);
                        }}
                      >
                        Edit
                      </button>
                    </>
                  )}
                </li>
              ))}
            </ul>
            <button type="button" onClick={removeSelected} className="rounded border px-3 py-1.5">
              Delete selected folders
            </button>
          </>
        )}
        {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}
      </div>
    </div>
  );
}
