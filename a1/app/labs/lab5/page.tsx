import { serverUrl } from "@/lib/serverUrl";

export default async function Lab5() {
  const server = await serverUrl();
  const link = (path: string) => `${server}${path}`;
  return (
    <div id="wd-lab5">
      <h2>Lab 5</h2>
      <p>
        These links call the HTTP server at <a href={server}>{server}</a>.
      </p>

      <h3>Environment</h3>
      <p>
        <code>NEXT_PUBLIC_HTTP_SERVER</code> = <code>{server}</code>
      </p>

      <h3>Welcome</h3>
      <a id="wd-welcome-link" href={link("/lab5/welcome")}>
        Welcome
      </a>

      <h3>Path Parameters</h3>
      <p>The two numbers are in the path. Add 12 and 30.</p>

      <h3>Add</h3>
      <a id="wd-lab5-add" href={link("/lab5/add/12/30")}>
        Add 12 + 30
      </a>

      <h3>Subtract</h3>
      <a id="wd-lab5-subtract" href={link("/lab5/subtract/30/12")}>
        Subtract 30 - 12
      </a>

      <h3>Multiply</h3>
      <a id="wd-lab5-multiply" href={link("/lab5/multiply/4/7")}>
        Multiply 4 * 7
      </a>

      <h3>Divide</h3>
      <a id="wd-lab5-divide" href={link("/lab5/divide/20/4")}>
        Divide 20 / 4
      </a>

      <h3>Query Parameters</h3>
      <p>The operation and the two numbers are query parameters.</p>

      <h3>Query Add and Subtract</h3>
      <a id="wd-lab5-calculator-add" href={link("/lab5/calculator?operation=add&a=12&b=30")}>
        Add 12 + 30
      </a>
      <br />
      <a
        id="wd-lab5-calculator-subtract"
        href={link("/lab5/calculator?operation=subtract&a=30&b=12")}
      >
        Subtract 30 - 12
      </a>

      <h3>Query Multiply and Divide</h3>
      <a
        id="wd-lab5-calculator-multiply"
        href={link("/lab5/calculator?operation=multiply&a=4&b=7")}
      >
        Multiply 4 * 7
      </a>
      <br />
      <a
        id="wd-lab5-calculator-divide"
        href={link("/lab5/calculator?operation=divide&a=20&b=4")}
      >
        Divide 20 / 4
      </a>

      <h3>Assignment Object</h3>
      <a id="wd-lab5-assignment" href={link("/lab5/assignment")}>
        Get assignment
      </a>

      <h3>Assignment Title</h3>
      <a id="wd-lab5-assignment-title" href={link("/lab5/assignment/title")}>
        Get assignment title
      </a>

      <h3>Module Object</h3>
      <a id="wd-lab5-module" href={link("/lab5/module")}>
        Get module
      </a>

      <h3>Module Name</h3>
      <a id="wd-lab5-module-name" href={link("/lab5/module/name")}>
        Get module name
      </a>

      <h3>Todos</h3>
      <a id="wd-lab5-todos" href={link("/lab5/todos")}>
        Get todos
      </a>

      <h3>Todo by Id</h3>
      <a id="wd-lab5-todo-id" href={link("/lab5/todos/1")}>
        Get todo 1
      </a>

      <h3>Completed Todos</h3>
      <a id="wd-lab5-todos-completed" href={link("/lab5/todos?completed=true")}>
        Get completed todos
      </a>

      <h3>Next.js Hello Route</h3>
      <a id="wd-lab5-hello-api" href={link("/api/lab5/hello")}>
        Hello
      </a>

      <h3>Next.js Calculator Route</h3>
      <a
        id="wd-lab5-calculator-api"
        href={link("/api/lab5/calculator?a=12&b=30&operation=add")}
      >
        Add 12 + 30
      </a>
    </div>
  );
}
