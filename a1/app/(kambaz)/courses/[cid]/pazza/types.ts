export type Folder = { _id: string; course: string; name: string };

export type Person = {
  _id: string;
  firstName: string;
  lastName: string;
  role: string;
};

export type Entry = {
  _id: string;
  author: string;
  authorName: string;
  authorRole: string;
  text: string;
  createdAt: string;
};

export type NestedReply = Entry;

export type Reply = Entry & { replies?: NestedReply[] };

export type Followup = Entry & { resolved?: boolean; replies?: Reply[] };

export type Post = {
  _id: string;
  course: string;
  type: "question" | "note";
  summary: string;
  details: string;
  folders: string[];
  audience: "class" | "individuals";
  recipients: string[];
  author: string;
  authorName: string;
  authorRole: string;
  createdAt: string;
  views?: string[];
  answers?: Entry[];
  followups?: Followup[];
};

export type Board = {
  folders: Folder[];
  posts: Post[];
  enrolled: number;
  people: Person[];
};

export type Actor = {
  _id: string;
  firstName: string;
  lastName: string;
  role: string;
};

export function isInstructor(role?: string) {
  return role === "FACULTY" || role === "ADMIN" || role === "TA";
}

export function roleLabel(role?: string) {
  return isInstructor(role) ? "instructor" : "student";
}

export function plain(html: string) {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function when(iso?: string) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString();
}

export function actorBody(user: Actor) {
  return {
    user: user._id,
    role: user.role,
    author: user._id,
    authorName: `${user.firstName} ${user.lastName}`,
    authorRole: user.role,
  };
}
