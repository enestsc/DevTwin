"use client"

import * as React from "react"
import { Bot, History, Loader2, Moon, Send, SquarePen, Sun, X } from "lucide-react"

import { ChatMessage, type Message } from "@/components/chat-message"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ApiError, getHistory, sendMessage, type HistoryItem } from "@/lib/api"
import { dictionaries, isLanguage, LANGUAGES } from "@/lib/i18n"
import { toggleTheme, useLanguage } from "@/lib/preferences"
import { cn } from "@/lib/utils"

export default function ChatPage() {
  const [language, setLanguage] = useLanguage()
  const t = dictionaries[language]

  const [messages, setMessages] = React.useState<Message[]>([])
  const [input, setInput] = React.useState("")
  const [loading, setLoading] = React.useState(false)
  const [history, setHistory] = React.useState<HistoryItem[]>([])
  const [historyOpen, setHistoryOpen] = React.useState(false)
  const endRef = React.useRef<HTMLDivElement>(null)

  const refreshHistory = React.useCallback(() => {
    getHistory()
      .then(setHistory)
      .catch((err) => console.error("Failed to fetch history", err))
  }, [])

  React.useEffect(refreshHistory, [refreshHistory])

  React.useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  React.useEffect(() => {
    if (messages.length) endRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, loading])

  const ask = async (text: string) => {
    const question = text.trim()
    if (!question || loading) return

    setMessages((prev) => [...prev, { role: "user", content: question }])
    setInput("")
    setLoading(true)
    try {
      const { answer } = await sendMessage(question, language)
      setMessages((prev) => [...prev, { role: "bot", content: answer }])
      refreshHistory()
    } catch (err) {
      console.error("Chat error", err)
      const notConfigured = err instanceof ApiError && err.status === 503
      setMessages((prev) => [...prev, { role: "error", content: notConfigured ? t.notConfigured : t.error }])
    } finally {
      setLoading(false)
    }
  }

  const openHistoryItem = (item: HistoryItem) => {
    setMessages([
      { role: "user", content: item.user_query },
      { role: "bot", content: item.bot_response },
    ])
    setHistoryOpen(false)
  }

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-background font-sans text-foreground">
      <header className="flex h-16 flex-none items-center justify-between gap-2 border-b px-3 shadow-sm md:px-6">
        <div className="flex min-w-0 items-center gap-2 md:gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label={t.openHistory}
            aria-expanded={historyOpen}
            onClick={() => setHistoryOpen(true)}
          >
            <History />
          </Button>
          <div className="hidden rounded-lg bg-primary/10 p-2 sm:block">
            <Bot className="size-6 text-primary" aria-hidden />
          </div>
          <div className="min-w-0">
            <h1 className="text-lg font-bold leading-tight">DevTwin</h1>
            <p className="truncate text-xs text-muted-foreground">{t.subtitle}</p>
          </div>
        </div>

        <div className="flex flex-none items-center gap-1 md:gap-2">
          <Button
            variant="ghost"
            size="icon"
            aria-label={t.newChat}
            title={t.newChat}
            disabled={loading}
            onClick={() => setMessages([])}
          >
            <SquarePen />
          </Button>
          <Button variant="ghost" size="icon" aria-label={t.theme} title={t.theme} onClick={toggleTheme}>
            <Moon className="dark:hidden" />
            <Sun className="hidden dark:block" />
          </Button>
          <select
            aria-label={t.language}
            value={language}
            onChange={(e) => isLanguage(e.target.value) && setLanguage(e.target.value)}
            className="h-9 rounded-md border bg-background px-2 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            {Object.entries(LANGUAGES).map(([code, name]) => (
              <option key={code} value={code}>
                {name}
              </option>
            ))}
          </select>
        </div>
      </header>

      <div className="relative flex flex-1 overflow-hidden">
        <aside
          className={cn(
            "w-64 flex-none flex-col overflow-hidden border-r bg-muted md:flex md:bg-muted/20",
            historyOpen ? "absolute inset-y-0 left-0 z-20 flex shadow-xl md:static md:shadow-none" : "hidden"
          )}
        >
          <div className="flex h-12 flex-none items-center justify-between border-b pl-4 pr-2 text-sm font-semibold">
            <span>{t.history}</span>
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              aria-label={t.close}
              onClick={() => setHistoryOpen(false)}
            >
              <X />
            </Button>
          </div>
          <ul className="flex-1 space-y-1 overflow-y-auto p-2">
            {history.length === 0 && <li className="p-2 text-xs text-muted-foreground">{t.emptyHistory}</li>}
            {history.map((item) => (
              <li key={item.id}>
                <Button
                  variant="ghost"
                  className="block h-9 w-full truncate px-3 text-left"
                  disabled={loading}
                  title={item.user_query}
                  onClick={() => openHistoryItem(item)}
                >
                  {item.user_query}
                </Button>
              </li>
            ))}
          </ul>
        </aside>

        <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto p-4 md:p-6" role="log" aria-live="polite">
            {messages.length === 0 ? (
              <div className="mx-auto flex min-h-full max-w-xl flex-col items-center justify-center text-center">
                <h2 className="text-2xl font-semibold text-balance">{t.emptyTitle}</h2>
                <p className="mt-2 text-sm text-muted-foreground text-balance">{t.emptyBody}</p>
                <div className="mt-6 flex w-full flex-col gap-2">
                  {t.suggestions.map((suggestion) => (
                    <Button
                      key={suggestion}
                      variant="outline"
                      className="h-auto justify-start whitespace-normal rounded-xl px-4 py-3 text-left"
                      onClick={() => ask(suggestion)}
                    >
                      {suggestion}
                    </Button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mx-auto max-w-3xl space-y-6 pb-4">
                {messages.map((message, index) => (
                  <ChatMessage key={index} {...message} />
                ))}
                {loading && (
                  <div className="flex items-center gap-2 pl-12 text-sm text-muted-foreground">
                    <Loader2 className="size-4 animate-spin" aria-hidden />
                    {t.thinking}
                  </div>
                )}
                <div ref={endRef} />
              </div>
            )}
          </div>

          <div className="flex-none border-t p-4">
            <form
              className="relative mx-auto max-w-3xl"
              onSubmit={(e) => {
                e.preventDefault()
                ask(input)
              }}
            >
              <Input
                aria-label={t.placeholder}
                placeholder={t.placeholder}
                value={input}
                maxLength={2000}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  // Enter confirms an IME composition (CJK input); don't send then.
                  if (e.key === "Enter" && e.nativeEvent.isComposing) e.preventDefault()
                }}
                className="h-12 rounded-full pl-4 pr-14 shadow-sm"
              />
              <Button
                type="submit"
                size="icon"
                aria-label={t.send}
                disabled={loading || !input.trim()}
                className="absolute right-1 top-1 size-10 rounded-full"
              >
                <Send />
              </Button>
            </form>
            <p className="mt-2 text-center text-[11px] text-muted-foreground">{t.disclaimer}</p>
          </div>
        </main>
      </div>
    </div>
  )
}
