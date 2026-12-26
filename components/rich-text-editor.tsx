import { useEditor, EditorContent, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import ImageExtension from "@tiptap/extension-image";
import { useEffect } from "react";

interface RichTextEditorProps {
  label: string;
  content: string;
  onChange: (html: string) => void;
}

function Toolbar({ editor }: { editor: Editor }) {
  const buttons = [
    { label: "Bold", action: () => editor.chain().focus().toggleBold().run(), active: editor.isActive("bold") },
    { label: "Italic", action: () => editor.chain().focus().toggleItalic().run(), active: editor.isActive("italic") },
    { label: "Heading", action: () => editor.chain().focus().toggleHeading({ level: 2 }).run(), active: editor.isActive("heading", { level: 2 }) },
    { label: "Bullet", action: () => editor.chain().focus().toggleBulletList().run(), active: editor.isActive("bulletList") },
    { label: "Ordered", action: () => editor.chain().focus().toggleOrderedList().run(), active: editor.isActive("orderedList") },
    { label: "Code", action: () => editor.chain().focus().toggleCodeBlock().run(), active: editor.isActive("codeBlock") },
  ];

  return (
    <div className="flex flex-wrap gap-1 pb-2 border-b mb-3">
      {buttons.map((b) => (
        <button
          key={b.label}
          type="button"
          onClick={b.action}
          className={`text-[11px] font-mono uppercase tracking-[0.1em] px-2 py-1 rounded ${
            b.active ? "bg-gray-200 dark:bg-gray-700" : "hover:bg-gray-100 dark:hover:bg-gray-800"
          }`}
        >
          {b.label}
        </button>
      ))}
    </div>
  );
}

export function RichTextEditor({ label, content, onChange }: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [StarterKit, ImageExtension],
    content,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
    editorProps: {
      attributes: {
        "aria-label": label,
        class: "prose prose-sm dark:prose-invert max-w-none min-h-[200px] outline-none",
      },
    },
  });

  useEffect(() => {
    // A slow mount can hand us an editor TipTap already destroyed; useEditor then supplies a new one.
    if (editor && !editor.isDestroyed && content !== editor.getHTML()) {
      editor.commands.setContent(content);
    }
  }, [content, editor]);

  if (!editor) return null;

  return (
    <div className="border rounded-lg p-3">
      <Toolbar editor={editor} />
      <EditorContent editor={editor} />
    </div>
  );
}
