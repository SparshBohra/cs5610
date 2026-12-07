import { serverUrl } from "@/lib/serverUrl";

export default async function Lab6() {
  const server = await serverUrl();
  const link = (path: string) => `${server}${path}`;
  return (
    <div id="wd-lab6">
      <h2>Lab 6</h2>
      <p>
        These links call the HTTP server at <a href={server}>{server}</a>.
        Courses, modules, users, and todos stay in MongoDB when that server
        has DATABASE_CONNECTION_STRING set.
      </p>

      <h3>MongoDB connection</h3>
      <a id="wd-lab6-status-link" href={link("/lab6/status")}>
        Connection status
      </a>

      <h3>Lab 6 todos</h3>
      <a id="wd-lab6-todos-link" href={link("/lab6/todos")}>
        All todos
      </a>
      <br />
      <a id="wd-lab6-todos-completed" href={link("/lab6/todos?completed=true")}>
        Completed todos
      </a>

      <h3>Users</h3>
      <a id="wd-lab6-users-link" href={link("/api/users")}>
        All users
      </a>
      <br />
      <a id="wd-lab6-users-role" href={link("/api/users?role=FACULTY")}>
        Faculty
      </a>
      <br />
      <a id="wd-lab6-users-name" href={link("/api/users?name=Tony")}>
        Name search
      </a>
    </div>
  );
}
