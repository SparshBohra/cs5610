import Rail from "../(kambaz)/Rail";
import { serverUrl } from "@/lib/serverUrl";
import TOC from "./TOC";
import "../(kambaz)/kambaz.css";

export default async function LabsFrame({
  children,
}: {
  children: React.ReactNode;
}) {
  const http = await serverUrl();
  return (
    <div id="wd-kambaz" className="font-sans">
      <Rail />
      <div className="wd-main-content-offset p-3" id="wd-main">
        <div className="flex gap-6">
          <div className="w-40 shrink-0">
            <TOC serverUrl={http} />
          </div>
          <div className="min-w-0 flex-1">{children}</div>
        </div>
      </div>
    </div>
  );
}
