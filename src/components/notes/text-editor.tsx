"use client";
import Highlight from "@tiptap/extension-highlight";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Loader } from "@/components/ui";

/** Content is stored as Tiptap JSON, never as HTML. */
export function TextEditor({ body, onChange }: { body: string; onChange: (body: string, text: string) => void }) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [StarterKit.configure({ link: false }), Highlight],
    content: body ? JSON.parse(body) : "",
    editorProps: { attributes: { class: "note-body min-h-72 outline-none", "aria-label": "Note text" } },
    onUpdate: ({ editor }) => onChange(JSON.stringify(editor.getJSON()), editor.getText()),
  });
  const on = useEditorState({
    editor,
    selector: ({ editor }) =>
      editor && ["bold", "italic", "underline", "bulletList", "orderedList", "highlight"].filter((m) => editor.isActive(m)).join(),
  });
  if (!editor) return <Loader className="min-h-72" />;

  const tools = [
    ["bold", "B", () => editor.chain().focus().toggleBold().run()],
    ["italic", "I", () => editor.chain().focus().toggleItalic().run()],
    ["underline", "U", () => editor.chain().focus().toggleUnderline().run()],
    ["bulletList", "• List", () => editor.chain().focus().toggleBulletList().run()],
    ["orderedList", "1. List", () => editor.chain().focus().toggleOrderedList().run()],
    ["highlight", "Highlight", () => editor.chain().focus().toggleHighlight().run()],
  ] as const;

  return (
    <>
      <div className="mb-4 flex flex-wrap gap-1 border-b border-line pb-2">
        {tools.map(([name, label, run]) => (
          <button key={name} type="button" aria-pressed={on?.split(",").includes(name)} onClick={run}
            className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${on?.split(",").includes(name) ? "bg-ink text-paper" : "text-muted"}`}>
            {label}
          </button>
        ))}
      </div>
      <EditorContent editor={editor} />
    </>
  );
}
