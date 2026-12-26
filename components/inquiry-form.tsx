import { lazy, Suspense, useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/lib/supabase";
import { ChatsCircle } from "@phosphor-icons/react";

const RichTextEditor = lazy(() =>
  import("@/components/rich-text-editor").then((m) => ({ default: m.RichTextEditor })),
);

export function InquiryForm() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // The editor emits "<p></p>" when empty, so check the text and not the HTML.
    const text = message.replace(/<[^>]*>|&nbsp;/g, "").trim();
    if (!name.trim() || !email.trim() || !text) {
      setError("Please fill in every field");
      return;
    }
    if (message.length > 10000) {
      setError("Message is too long");
      return;
    }
    setSending(true);
    setError(null);

    const { error: err } = await supabase.from("inquiries").insert({
      name,
      email,
      message,
    });

    setSending(false);
    if (err) {
      setError(err.message);
    } else {
      setSent(true);
      setName("");
      setEmail("");
      setMessage("");
    }
  };

  const handleClose = () => {
    setOpen(false);
    setSent(false);
    setError(null);
  };

  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        className="bg-primary dark:text-background fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-full shadow-lg hover:opacity-90 transition-opacity"
        aria-label="Send inquiry"
        size="lg"
      >
        <ChatsCircle size={18} />
        <span className="text-[11px] font-mono uppercase tracking-[0.08em]">
          Message
        </span>
      </Button>

      <Sheet
        open={open}
        onOpenChange={(o) => {
          if (!o) handleClose();
        }}
      >
        <SheetContent
          side="right"
          className="w-full sm:max-w-md p-6 flex flex-col"
        >
          <SheetTitle className="text-sm font-bold">Send a message</SheetTitle>
          <SheetDescription className="text-[11px] font-mono uppercase tracking-[0.1em] text-gray-400">
            I'll get back to you as soon as possible
          </SheetDescription>

          {sent ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-4">
              <p className="text-sm">Message sent successfully!</p>
              <Button
                onClick={handleClose}
                variant="outline"
                className="text-[11px] font-mono uppercase tracking-[0.1em]"
              >
                Close
              </Button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="flex-1 flex flex-col gap-4 mt-6 min-h-0"
            >
              <div className="space-y-2">
                <Label htmlFor="inquiry-name" className="text-[11px] font-mono uppercase tracking-[0.1em] text-gray-400">
                  Name
                </Label>
                <Input
                  id="inquiry-name"
                  maxLength={200}
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="inquiry-email" className="text-[11px] font-mono uppercase tracking-[0.1em] text-gray-400">
                  Email
                </Label>
                <Input
                  id="inquiry-email"
                  maxLength={320}
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2 flex-1 flex flex-col min-h-0">
                <Label className="text-[11px] font-mono uppercase tracking-[0.1em] text-gray-400">
                  Message
                </Label>
                <div className="flex-1 overflow-auto">
                  <Suspense fallback={<Skeleton className="h-60 w-full" />}>
                    <RichTextEditor label="Message" content={message} onChange={setMessage} />
                  </Suspense>
                </div>
              </div>

              {error && (
                <p role="alert" className="text-[11px] font-mono uppercase tracking-[0.1em] text-red-500">
                  {error}
                </p>
              )}

              <Button
                type="submit"
                disabled={sending}
                className="text-[11px] font-mono uppercase tracking-[0.1em] rounded-lg dark:text-background"
              >
                {sending ? "Sending..." : "Send message"}
              </Button>
            </form>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}
