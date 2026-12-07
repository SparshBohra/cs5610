"use client";

import { useState } from "react";
import { DefaultEditor } from "react-simple-wysiwyg";
import { request } from "./api";
import {
  actorBody,
  isInstructor,
  plain,
  roleLabel,
  when,
  type Actor,
  type Entry,
  type Folder,
  type Followup,
  type Post,
  type Reply,
} from "./types";

function Actions({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) {
  return (
    <select
      aria-label="Actions"
      defaultValue=""
      onChange={(event) => {
        const value = event.target.value;
        event.currentTarget.value = "";
        if (value === "edit") onEdit();
        if (value === "delete") onDelete();
      }}
      className="rounded border border-neutral-300 px-2 py-1 text-sm"
    >
      <option value="">Actions</option>
      <option value="edit">Edit</option>
      <option value="delete">Delete</option>
    </select>
  );
}

export default function PostDetail({
  post,
  folders,
  user,
  onChange,
  onEdit,
  onDelete,
}: {
  post: Post;
  folders: Folder[];
  user: Actor;
  onChange: (post: Post) => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [answer, setAnswer] = useState("");
  const [followup, setFollowup] = useState("");
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState<{ id: string; text: string } | null>(null);
  const [error, setError] = useState("");
  const instructor = isInstructor(user.role);
  const canManagePost = instructor || post.author === user._id;
  const folderNames = (post.folders || [])
    .map((id) => folders.find((folder) => folder._id === id)?.name)
    .filter(Boolean)
    .join(", ");

  const run = async (path: string, method: string, body: unknown) => {
    setError("");
    try {
      const next = await request<Post>(path, method, { ...actorBody(user), ...(body as object) });
      onChange(next);
      return true;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Request failed");
      return false;
    }
  };

  const postAnswer = async () => {
    if (!plain(answer)) {
      setError("Answer is required.");
      return;
    }
    if (await run(`/api/pazza/posts/${post._id}/answers`, "POST", { text: answer })) {
      setAnswer("");
    }
  };

  const saveEdit = async (path: string) => {
    if (!editing || !plain(editing.text)) {
      setError("Text is required.");
      return;
    }
    if (await run(path, "PUT", { text: editing.text })) setEditing(null);
  };

  const studentAnswers = (post.answers || []).filter((item) => !isInstructor(item.authorRole));
  const instructorAnswers = (post.answers || []).filter((item) => isInstructor(item.authorRole));

  const answerBlock = (item: Entry, title: string) => {
    const mine = instructor || item.author === user._id;
    const editingThis = editing?.id === item._id;
    return (
      <article key={item._id} className="mb-3 rounded border border-neutral-200 p-3">
        <p className="text-sm text-neutral-600">
          {item.authorName} ({roleLabel(item.authorRole)}) · {when(item.createdAt)}
        </p>
        {editingThis ? (
          <div className="mt-2">
            {title === "answer" ? (
              <DefaultEditor
                value={editing.text}
                onChange={(event) => setEditing({ id: item._id, text: event.target.value })}
              />
            ) : (
              <textarea
                value={editing.text}
                onChange={(event) => setEditing({ id: item._id, text: event.target.value })}
                className="w-full rounded border px-2 py-1"
              />
            )}
            <button
              type="button"
              className="mt-2 mr-2 rounded bg-red-700 px-3 py-1 text-white"
              onClick={() => saveEdit(`/api/pazza/posts/${post._id}/answers/${item._id}`)}
            >
              Save
            </button>
            <button type="button" onClick={() => setEditing(null)}>
              Cancel
            </button>
          </div>
        ) : (
          <div className="mt-2" dangerouslySetInnerHTML={{ __html: item.text }} />
        )}
        {mine ? (
          <div className="mt-2 flex items-center gap-2">
            <button type="button" className="text-sm text-red-700" onClick={() => setEditing({ id: item._id, text: item.text })}>
              Edit
            </button>
            <Actions
              onEdit={() => setEditing({ id: item._id, text: item.text })}
              onDelete={() => {
                if (confirm("Delete this answer?")) {
                  void run(`/api/pazza/posts/${post._id}/answers/${item._id}`, "DELETE", {});
                }
              }}
            />
          </div>
        ) : null}
      </article>
    );
  };

  const replyBox = (key: string, placeholder: string, onPost: (text: string) => void) => (
    <div className="mt-2">
      <label className="mb-1 block text-sm">Reply</label>
      <textarea
        value={replyDrafts[key] || ""}
        placeholder={placeholder}
        onChange={(event) => setReplyDrafts({ ...replyDrafts, [key]: event.target.value })}
        className="w-full rounded border border-neutral-300 px-2 py-1"
      />
      <button
        type="button"
        className="mt-1 rounded border px-3 py-1 text-sm"
        onClick={() => {
          const text = (replyDrafts[key] || "").trim();
          if (!text) {
            setError("Reply is required.");
            return;
          }
          onPost(text);
        }}
      >
        Reply
      </button>
    </div>
  );

  const nested = (followup: Followup, reply: Reply, item: Entry) => {
    const mine = instructor || item.author === user._id;
    return (
      <div key={item._id} className="mt-2 border-l-2 border-neutral-200 pl-3">
        <p className="text-sm text-neutral-600">
          {item.authorName} · {when(item.createdAt)}
        </p>
        {editing?.id === item._id ? (
          <div>
            <textarea
              value={editing.text}
              onChange={(event) => setEditing({ id: item._id, text: event.target.value })}
              className="w-full rounded border px-2 py-1"
            />
            <button
              type="button"
              className="mr-2 text-sm text-red-700"
              onClick={() =>
                saveEdit(
                  `/api/pazza/posts/${post._id}/followups/${followup._id}/replies/${reply._id}/replies/${item._id}`,
                )
              }
            >
              Save
            </button>
            <button type="button" className="text-sm" onClick={() => setEditing(null)}>
              Cancel
            </button>
          </div>
        ) : (
          <p>{item.text}</p>
        )}
        {mine ? (
          <Actions
            onEdit={() => setEditing({ id: item._id, text: item.text })}
            onDelete={() => {
              if (confirm("Delete this reply?")) {
                void run(
                  `/api/pazza/posts/${post._id}/followups/${followup._id}/replies/${reply._id}/replies/${item._id}`,
                  "DELETE",
                  {},
                );
              }
            }}
          />
        ) : null}
      </div>
    );
  };

  return (
    <div className="p-4">
      <p className="text-sm text-neutral-600">
        {(post.views || []).length} views · {folderNames || "No folder"} · {post.authorName} (
        {roleLabel(post.authorRole)}) · {when(post.createdAt)}
      </p>
      <h2 className="mt-2 text-2xl font-semibold">{post.summary}</h2>
      <div className="mt-3" dangerouslySetInnerHTML={{ __html: post.details }} />
      {canManagePost ? (
        <div className="mt-3 flex items-center gap-3">
          <button type="button" className="text-red-700" onClick={onEdit}>
            Edit
          </button>
          <Actions onEdit={onEdit} onDelete={onDelete} />
        </div>
      ) : null}
      {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}

      {post.type === "question" ? (
        <>
          <section className="mt-6">
            <h3 className="mb-2 text-lg font-semibold">Student&apos;s Answers</h3>
            {studentAnswers.map((item) => answerBlock(item, "answer"))}
            {!instructor ? (
              <div className="mt-2">
                <DefaultEditor value={answer} onChange={(event) => setAnswer(event.target.value)} />
                <button type="button" onClick={postAnswer} className="mt-2 rounded bg-red-700 px-3 py-1 text-white">
                  Post Answer
                </button>
              </div>
            ) : null}
          </section>
          <section className="mt-6">
            <h3 className="mb-2 text-lg font-semibold">Instructor&apos;s Answers</h3>
            {instructorAnswers.map((item) => answerBlock(item, "answer"))}
            {instructor ? (
              <div className="mt-2">
                <DefaultEditor value={answer} onChange={(event) => setAnswer(event.target.value)} />
                <button type="button" onClick={postAnswer} className="mt-2 rounded bg-red-700 px-3 py-1 text-white">
                  Post Answer
                </button>
              </div>
            ) : null}
          </section>
        </>
      ) : null}

      <section className="mt-6">
        <h3 className="mb-2 text-lg font-semibold">Followup Discussion</h3>
        <label className="mb-1 block text-sm" htmlFor="pazza-followup">
          Start a new followup discussion
        </label>
        <textarea
          id="pazza-followup"
          value={followup}
          onChange={(event) => setFollowup(event.target.value)}
          className="w-full rounded border border-neutral-300 px-2 py-1"
        />
        <button
          type="button"
          className="mt-2 rounded border px-3 py-1"
          onClick={() => {
            if (!followup.trim()) {
              setError("Discussion is required.");
              return;
            }
            void run(`/api/pazza/posts/${post._id}/followups`, "POST", { text: followup }).then((ok) => {
              if (ok) setFollowup("");
            });
          }}
        >
          Post Followup
        </button>

        {(post.followups || []).map((item) => {
          const mine = instructor || item.author === user._id;
          return (
            <article key={item._id} className="mt-4 rounded border border-neutral-200 p-3">
              <div className="mb-2 flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    run(`/api/pazza/posts/${post._id}/followups/${item._id}`, "PUT", { resolved: true })
                  }
                  className={item.resolved ? "rounded bg-green-700 px-2 py-1 text-sm text-white" : "rounded border px-2 py-1 text-sm"}
                >
                  Resolved
                </button>
                <button
                  type="button"
                  onClick={() =>
                    run(`/api/pazza/posts/${post._id}/followups/${item._id}`, "PUT", { resolved: false })
                  }
                  className={!item.resolved ? "rounded bg-neutral-800 px-2 py-1 text-sm text-white" : "rounded border px-2 py-1 text-sm"}
                >
                  Unresolved
                </button>
              </div>
              <p className="text-sm text-neutral-600">
                {item.authorName} · {when(item.createdAt)}
              </p>
              {editing?.id === item._id ? (
                <div className="mt-2">
                  <textarea
                    value={editing.text}
                    onChange={(event) => setEditing({ id: item._id, text: event.target.value })}
                    className="w-full rounded border px-2 py-1"
                  />
                  <button
                    type="button"
                    className="mr-2 text-sm text-red-700"
                    onClick={() => saveEdit(`/api/pazza/posts/${post._id}/followups/${item._id}`)}
                  >
                    Save
                  </button>
                  <button type="button" className="text-sm" onClick={() => setEditing(null)}>
                    Cancel
                  </button>
                </div>
              ) : (
                <p className="mt-1">{item.text}</p>
              )}
              {mine ? (
                <div className="mt-2">
                  <Actions
                    onEdit={() => setEditing({ id: item._id, text: item.text })}
                    onDelete={() => {
                      if (confirm("Delete this discussion?")) {
                        void run(`/api/pazza/posts/${post._id}/followups/${item._id}`, "DELETE", {});
                      }
                    }}
                  />
                </div>
              ) : null}
              {(item.replies || []).map((reply) => {
                const replyMine = instructor || reply.author === user._id;
                return (
                  <div key={reply._id} className="mt-3 border-l-2 border-neutral-200 pl-3">
                    <p className="text-sm text-neutral-600">
                      {reply.authorName} · {when(reply.createdAt)}
                    </p>
                    {editing?.id === reply._id ? (
                      <div>
                        <textarea
                          value={editing.text}
                          onChange={(event) => setEditing({ id: reply._id, text: event.target.value })}
                          className="w-full rounded border px-2 py-1"
                        />
                        <button
                          type="button"
                          className="mr-2 text-sm text-red-700"
                          onClick={() =>
                            saveEdit(`/api/pazza/posts/${post._id}/followups/${item._id}/replies/${reply._id}`)
                          }
                        >
                          Save
                        </button>
                        <button type="button" className="text-sm" onClick={() => setEditing(null)}>
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <p>{reply.text}</p>
                    )}
                    {replyMine ? (
                      <Actions
                        onEdit={() => setEditing({ id: reply._id, text: reply.text })}
                        onDelete={() => {
                          if (confirm("Delete this reply?")) {
                            void run(
                              `/api/pazza/posts/${post._id}/followups/${item._id}/replies/${reply._id}`,
                              "DELETE",
                              {},
                            );
                          }
                        }}
                      />
                    ) : null}
                    {(reply.replies || []).map((child) => nested(item, reply, child))}
                    {replyBox(`nested-${reply._id}`, "Reply to this reply", (text) => {
                      void run(
                        `/api/pazza/posts/${post._id}/followups/${item._id}/replies/${reply._id}/replies`,
                        "POST",
                        { text },
                      ).then((ok) => {
                        if (ok) setReplyDrafts({ ...replyDrafts, [`nested-${reply._id}`]: "" });
                      });
                    })}
                  </div>
                );
              })}
              {replyBox(item._id, "Reply to this discussion", (text) => {
                void run(`/api/pazza/posts/${post._id}/followups/${item._id}/replies`, "POST", { text }).then(
                  (ok) => {
                    if (ok) setReplyDrafts({ ...replyDrafts, [item._id]: "" });
                  },
                );
              })}
            </article>
          );
        })}
      </section>
    </div>
  );
}
