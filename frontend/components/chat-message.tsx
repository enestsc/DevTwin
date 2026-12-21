import { Bot, User } from "lucide-react"
import Markdown from "react-markdown"

import { cn } from "@/lib/utils"

export interface Message {
  role: "user" | "bot" | "error"
  content: string
}

export function ChatMessage({ role, content }: Message) {
  const isUser = role === "user"
  return (
    <div className={cn("flex items-start gap-3", isUser && "flex-row-reverse")}>
      <div
        aria-hidden
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-full border shadow-sm",
          isUser ? "border-primary bg-primary text-primary-foreground" : "bg-background"
        )}
      >
        {isUser ? <User size={18} /> : <Bot size={18} />}
      </div>
      <div
        className={cn(
          "min-w-0 max-w-[85%] break-words rounded-2xl p-4 text-sm leading-relaxed shadow-sm md:text-base",
          isUser ? "rounded-tr-sm bg-primary text-primary-foreground" : "rounded-tl-sm border bg-card",
          role === "error" && "border-destructive/50 text-destructive"
        )}
      >
        {role === "bot" ? (
          <div className="markdown">
            <Markdown>{content}</Markdown>
          </div>
        ) : (
          <p className="whitespace-pre-wrap">{content}</p>
        )}
      </div>
    </div>
  )
}
