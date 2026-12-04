import { Suspense } from "react";
import { Editor } from "@/components/dashboard/Editor";

export default function EditorPage() {
  return (
    <Suspense>
      <Editor />
    </Suspense>
  );
}
