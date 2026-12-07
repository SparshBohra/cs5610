"use client";

import { useState } from "react";
import Link from "next/link";
import { DefaultEditor } from "react-simple-wysiwyg";
import { request } from "./api";
import { actorBody, plain, type Actor, type Folder, type Person, type Post } from "./types";

const field = "mb-1 block text-sm font-medium";
const input = "mb-3 w-full rounded border border-neutral-300 px-3 py-1.5";

export default function NewPost({
  cid,
  user,
  folders,
  people,
  initial,
  onCancel,
  onSaved,
}: {
  cid: string;
  user: Actor;
  folders: Folder[];
  people: Person[];
  initial: Post | null;
  onCancel: () => void;
  onSaved: (post: Post) => void;
}) {
  const [type, setType] = useState<"question" | "note">(initial?.type || "question");
  const [audience, setAudience] = useState<"class" | "individuals">(
    initial?.audience || "class",
  );
  const [recipients, setRecipients] = useState<string[]>(initial?.recipients || []);
  const [selectedFolders, setSelectedFolders] = useState<string[]>(initial?.folders || []);
  const [summary, setSummary] = useState(initial?.summary || "");
  const [details, setDetails] = useState(initial?.details || "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const toggle = (list: string[], value: string, setList: (next: string[]) => void) => {
    setList(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
  };

  const publish = async () => {
    const nextErrors: Record<string, string> = {};
    if (!summary.trim()) nextErrors.summary = "Summary is required.";
    else if (summary.trim().length > 100) nextErrors.summary = "Summary must be at most 100 characters.";
    if (!plain(details)) nextErrors.details = "Details are required.";
    if (selectedFolders.length === 0) nextErrors.folders = "Select at least one folder.";
    if (audience === "individuals" && recipients.length === 0) {
      nextErrors.recipients = "Select at least one person.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    setSaving(true);
    try {
      const body = {
        ...actorBody(user),
        type,
        audience,
        recipients,
        folders: selectedFolders,
        summary: summary.trim(),
        details,
      };
      const post = initial
        ? await request<Post>(`/api/pazza/posts/${initial._id}`, "PUT", body)
        : await request<Post>(`/api/courses/${cid}/pazza/posts`, "POST", body);
      onSaved(post);
    } catch (error) {
      setErrors({
        form: error instanceof Error ? error.message : "Could not save the post.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-4">
      <div className="mb-4 flex gap-4 border-b border-neutral-200 pb-2">
        {(["question", "note"] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setType(item)}
            className={type === item ? "font-bold underline" : "text-neutral-600"}
          >
            {item === "question" ? "Question" : "Note"}
          </button>
        ))}
      </div>

      <p className={field}>Post To</p>
      <label className="mb-1 block">
        <input
          type="radio"
          name="post-to"
          checked={audience === "class"}
          onChange={() => setAudience("class")}
          className="mr-2"
        />
        Entire Class
      </label>
      <label className="mb-2 block">
        <input
          type="radio"
          name="post-to"
          checked={audience === "individuals"}
          onChange={() => setAudience("individuals")}
          className="mr-2"
        />
        Individual Students/Instructors
      </label>
      {audience === "individuals" ? (
        <div className="mb-3 max-h-40 overflow-auto rounded border border-neutral-200 p-2">
          <label className="mb-1 block">
            <input
              type="checkbox"
              checked={recipients.includes("instructors")}
              onChange={() => toggle(recipients, "instructors", setRecipients)}
              className="mr-2"
            />
            Instructors
          </label>
          {people.map((person) => (
            <label key={person._id} className="mb-1 block">
              <input
                type="checkbox"
                checked={recipients.includes(person._id)}
                onChange={() => toggle(recipients, person._id, setRecipients)}
                className="mr-2"
              />
              {person.firstName} {person.lastName}
            </label>
          ))}
          {errors.recipients ? <p className="text-sm text-red-600">{errors.recipients}</p> : null}
        </div>
      ) : null}

      <p className={field}>Select Folders</p>
      <div className="mb-1 flex flex-wrap gap-3">
        {folders.map((folder) => (
          <label key={folder._id}>
            <input
              type="checkbox"
              checked={selectedFolders.includes(folder._id)}
              onChange={() => toggle(selectedFolders, folder._id, setSelectedFolders)}
              className="mr-1"
            />
            {folder.name}
          </label>
        ))}
      </div>
      <p className="mb-3 text-sm">
        <Link href={`/courses/${cid}/pazza/manage`} className="text-red-600">
          Manage and reorder folders
        </Link>
      </p>
      {errors.folders ? <p className="mb-3 text-sm text-red-600">{errors.folders}</p> : null}

      <label className={field} htmlFor="pazza-summary">
        Summary
      </label>
      <input
        id="pazza-summary"
        value={summary}
        maxLength={100}
        placeholder="One line summary"
        onChange={(event) => setSummary(event.target.value)}
        className={input}
      />
      <p className="mb-3 text-xs text-neutral-500">{summary.trim().length}/100</p>
      {errors.summary ? <p className="mb-3 text-sm text-red-600">{errors.summary}</p> : null}

      <label className={field}>Details</label>
      <DefaultEditor value={details} onChange={(event) => setDetails(event.target.value)} />
      {errors.details ? <p className="mt-2 text-sm text-red-600">{errors.details}</p> : null}
      {errors.form ? <p className="mt-2 text-sm text-red-600">{errors.form}</p> : null}

      <div className="mt-4 flex gap-3">
        <button
          type="button"
          disabled={saving}
          onClick={publish}
          className="rounded bg-red-700 px-4 py-2 text-white disabled:opacity-60"
        >
          {initial ? "Save" : type === "note" ? "Post My Note" : "Post My Question"}
        </button>
        <button type="button" onClick={onCancel} className="rounded border px-4 py-2">
          Cancel
        </button>
      </div>
    </div>
  );
}
