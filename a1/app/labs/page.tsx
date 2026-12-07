import Link from "next/link";
import { serverUrl } from "@/lib/serverUrl";

export default async function Labs() {
  const http = await serverUrl();
  return (
    <div id="wd-labs">
      <h1 className="mb-4 text-3xl font-semibold">Labs</h1>
      <ul className="space-y-2 text-lg">
        <li>
          <Link href="/labs/lab1" className="text-red-600 no-underline">
            Lab 1
          </Link>
        </li>
        <li>
          <Link href="/labs/lab2" className="text-red-600 no-underline">
            Lab 2
          </Link>
        </li>
        <li>
          <Link href="/labs/lab3" className="text-red-600 no-underline">
            Lab 3
          </Link>
        </li>
        <li>
          <Link href="/labs/lab4" className="text-red-600 no-underline">
            Lab 4
          </Link>
        </li>
        <li>
          <Link href="/labs/lab5" className="text-red-600 no-underline">
            Lab 5
          </Link>
        </li>
        <li>
          <Link href="/labs/lab6" className="text-red-600 no-underline">
            Lab 6
          </Link>
        </li>
        <li>
          <Link href="/dashboard" className="text-red-600 no-underline">
            Kambaz
          </Link>
        </li>
        <li>
          <a
            href="https://github.com/SparshBohra/cs5610"
            className="text-red-600 no-underline"
          >
            GitHub
          </a>
        </li>
        <li>
          <a
            href="https://github.com/SparshBohra/cs5610/tree/a6/server"
            className="text-red-600 no-underline"
          >
            Server GitHub
          </a>
        </li>
        <li>
          <a href={http} className="text-red-600 no-underline">
            HTTP Server
          </a>
        </li>
      </ul>
    </div>
  );
}
