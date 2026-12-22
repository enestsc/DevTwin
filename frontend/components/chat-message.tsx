import * as React from "react"
import { Bot, Check, Copy, RotateCw, TriangleAlert } from "lucide-react"
import Markdown from "react-markdown"

import { Button } from "@/components/ui/button"
import type { Dictionary } from "@/lib/i18n"

export interface Message {
  role: "user" | "bot" | "error"
  content: string
}

function CopyButton({ text, t }: { text: string; t: Dictionary }) {
  const [copied, setCopied] = React.useState(false)

  React.useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  return (
    <Button
      variant="ghost"
      size="sm"
      className="-ml-2 h-7 gap-1.5 px-2 text-xs text-muted-foreground"
      onClick={() => {
        navigator.clipboard?.writeText(text).then(
          () => setCopied(true),
          () => setCopied(false)
        )
      }}
    >
      {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
      {copied ? t.copied : t.copy}
    </Button>
  )
}

export function ChatMessage({ role, content, t, onRetry }: Message & { t: Dictionary; onRetry?: () => void }) {
  if (role === "user") {
    return (
      <div className="flex justify-end animate-in fade-in slide-in-from-bottom-1 duration-150">
        <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-3xl rounded-br-lg bg-primary px-5 py-3 text-sm leading-relaxed text-primary-foreground shadow-md shadow-primary/20 md:text-[15px]">
          {content}
        </p>
      </div>
    )
  }

  const failed = role === "error"
  return (
    <div className="flex items-start gap-3 animate-in fade-in slide-in-from-bottom-1 duration-150 md:gap-4">
      <div aria-hidden className="brand-mark flex size-8 shrink-0 items-center justify-center rounded-xl shadow-sm">
        {failed ? <TriangleAlert size={16} /> : <Bot size={16} />}
      </div>
      <div className="min-w-0 flex-1">
        <div
          className={
            failed
              ? "rounded-2xl border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive"
              : "rounded-2xl border bg-card p-4 text-sm leading-relaxed text-card-foreground shadow-sm md:p-5 md:text-[15px]"
          }
        >
          {failed ? (
            <p>{content}</p>
          ) : (
            <div className="markdown break-words">
              <Markdown>{content}</Markdown>
            </div>
          )}
        </div>
        <div className="mt-1.5">
          {failed ? (
            onRetry && (
              <Button variant="outline" size="sm" className="gap-1.5" onClick={onRetry}>
                <RotateCw className="size-3.5" />
                {t.retry}
              </Button>
            )
          ) : (
            <CopyButton text={content} t={t} />
          )}
        </div>
      </div>
    </div>
  )
}
