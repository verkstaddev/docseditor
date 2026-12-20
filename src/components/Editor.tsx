"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import Underline from "@tiptap/extension-underline";
import TextAlign from "@tiptap/extension-text-align";
import { Color } from "@tiptap/extension-color";
import { TextStyle } from "@tiptap/extension-text-style";
import { useEffect, useState } from "react";

export default function Editor({
  initialContent,
  onChange,
  editable = true,
}: {
  initialContent: string;
  onChange?: (html: string) => void;
  editable?: boolean;
}) {
  const [mounted, setMounted] = useState(false);
  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Link.configure({ openOnClick: false }),
      Placeholder.configure({ placeholder: "Start writing…" }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      TextStyle,
      Color,
    ],
    content: initialContent || "<p></p>",
    editable,
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      onChange?.(editor.getHTML());
    },
  });

  useEffect(() => setMounted(true), []);

  if (!mounted || !editor) {
    return <div className="min-h-[300px] animate-pulse rounded bg-gray-100" />;
  }

  const btn = (active: boolean, onClick: () => void, label: string) => (
    <button
      type="button"
      onClick={onClick}
      className={`rounded px-2 py-1 text-sm ${active ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}
    >
      {label}
    </button>
  );

  return (
    <div className="flex flex-col gap-2">
      {editable && (
        <div className="flex flex-wrap gap-1 border-b pb-2">
          {btn(editor.isActive("bold"), () => editor.chain().focus().toggleBold().run(), "B")}
          {btn(editor.isActive("italic"), () => editor.chain().focus().toggleItalic().run(), "I")}
          {btn(editor.isActive("underline"), () => editor.chain().focus().toggleUnderline().run(), "U")}
          {btn(editor.isActive("strike"), () => editor.chain().focus().toggleStrike().run(), "S")}
          {btn(editor.isActive("heading", { level: 1 }), () => editor.chain().focus().toggleHeading({ level: 1 }).run(), "H1")}
          {btn(editor.isActive("heading", { level: 2 }), () => editor.chain().focus().toggleHeading({ level: 2 }).run(), "H2")}
          {btn(editor.isActive("bulletList"), () => editor.chain().focus().toggleBulletList().run(), "• List")}
          {btn(editor.isActive("orderedList"), () => editor.chain().focus().toggleOrderedList().run(), "1. List")}
          {btn(editor.isActive("blockquote"), () => editor.chain().focus().toggleBlockquote().run(), "Quote")}
          {btn(false, () => {
            const url = window.prompt("URL");
            if (url) editor.chain().focus().setLink({ href: url }).run();
          }, "Link")}
          {btn(editor.isActive({ textAlign: "center" }), () => editor.chain().focus().setTextAlign("center").run(), "Center")}
        </div>
      )}
      <EditorContent editor={editor} className="prose max-w-none min-h-[400px] focus:outline-none" />
    </div>
  );
}
