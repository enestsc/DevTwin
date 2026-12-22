"use client"

import * as React from "react"
import { ArrowUp, Bot, BriefcaseBusiness, FolderGit2, Globe, History, MessageSquare, Moon, SquarePen, Sun, UserRound, X } from "lucide-react"

import { ChatMessage, type Message } from "@/components/chat-message"
import { Button } from "@/components/ui/button"
import { ApiError, getHistory, sendMessage, type HistoryItem } from "@/lib/api"
import { dictionaries, isLanguage, LANGUAGES } from "@/lib/i18n"
import { toggleTheme, useLanguage } from "@/lib/preferences"
import { cn } from "@/lib/utils"

const SUGGESTION_ICONS = [UserRound, FolderGit2, BriefcaseBusiness]

export default function ChatPage() {
  const [language, setLanguage] = useLanguage()
  const t = dictionaries[language]

  const [messages, setMessages] = React.useState<Message[]>([])
  const [input, setInput] = React.useState("")
  const [loading, setLoading] = React.useState(false)
  const [history, setHistory] = React.useState<HistoryItem[]>([])
  const [historyOpen, setHistoryOpen] = React.useState(false)
  const endRef = React.useRef<HTMLDivElement>(null)
  const historyButtonRef = React.useRef<HTMLButtonElement>(null)
  const closeButtonRef = React.useRef<HTMLButtonElement>(null)

  const closeHistory = React.useCallback(() => {
    setHistoryOpen(false)
    historyButtonRef.current?.focus()
  }, [])

  React.useEffect(() => {
    if (!historyOpen) return
    closeButtonRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeHistory()
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [historyOpen, closeHistory])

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

  const ask = async (text: string, retry = false) => {
    const question = text.trim()
    if (!question || loading) return

    // A retry replaces the failed reply instead of repeating the question.
    setMessages((prev) => (retry ? prev.slice(0, -1) : [...prev, { role: "user", content: question }]))
    if (!retry) setInput("")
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
    if (historyOpen) closeHistory()
  }

  const lastQuestion = messages.findLast((m) => m.role === "user")?.content

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-background font-sans text-foreground">
      <header className="flex h-16 flex-none items-center justify-between gap-2 border-b bg-card/70 px-3 backdrop-blur md:px-5">
        <div className="flex min-w-0 items-center gap-2 md:gap-3">
          <Button
            ref={historyButtonRef}
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label={t.openHistory}
            aria-expanded={historyOpen}
            onClick={() => setHistoryOpen(true)}
          >
            <History />
          </Button>
          <div className="brand-mark hidden size-9 items-center justify-center rounded-xl shadow-md shadow-primary/25 sm:flex">
            <Bot className="size-5" aria-hidden />
          </div>
          <div className="min-w-0">
            <h1 className="text-[17px] font-semibold leading-tight tracking-tight">DevTwin</h1>
            <p className="truncate text-xs text-muted-foreground">{t.subtitle}</p>
          </div>
        </div>

        <div className="flex flex-none items-center gap-1 md:gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full"
            aria-label={t.newChat}
            title={t.newChat}
            disabled={loading}
            onClick={() => setMessages([])}
          >
            <SquarePen />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full"
            aria-label={t.theme}
            title={t.theme}
            onClick={toggleTheme}
          >
            <Moon className="dark:hidden" />
            <Sun className="hidden dark:block" />
          </Button>
          <div className="relative">
            <Globe aria-hidden className="pointer-events-none absolute left-3 top-2.5 size-4 text-muted-foreground" />
            <select
              aria-label={t.language}
              value={language}
              onChange={(e) => isLanguage(e.target.value) && setLanguage(e.target.value)}
              className="h-9 appearance-none rounded-full border bg-card pl-9 pr-4 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              {Object.entries(LANGUAGES).map(([code, name]) => (
                <option key={code} value={code}>
                  {name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      <div className="relative flex flex-1 overflow-hidden">
        {historyOpen && (
          <div aria-hidden className="absolute inset-0 z-10 bg-black/40 md:hidden" onClick={closeHistory} />
        )}
        <aside
          className={cn(
            "w-72 flex-none flex-col overflow-hidden border-r bg-card md:flex md:bg-card/50",
            historyOpen ? "absolute inset-y-0 left-0 z-20 flex shadow-2xl md:static md:shadow-none" : "hidden"
          )}
        >
          <div className="flex h-14 flex-none items-center justify-between pl-5 pr-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t.history}</h2>
            <Button
              ref={closeButtonRef}
              variant="ghost"
              size="icon"
              className="md:hidden"
              aria-label={t.close}
              onClick={closeHistory}
            >
              <X />
            </Button>
          </div>
          <ul className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-3">
            {history.length === 0 && <li className="p-2 text-xs text-muted-foreground">{t.emptyHistory}</li>}
            {history.map((item) => (
              <li key={item.id}>
                <Button
                  variant="ghost"
                  className="h-10 w-full justify-start gap-2.5 rounded-xl px-3 font-normal"
                  disabled={loading}
                  title={item.user_query}
                  onClick={() => openHistoryItem(item)}
                >
                  <MessageSquare aria-hidden className="size-4 text-muted-foreground" />
                  <span className="truncate">{item.user_query}</span>
                </Button>
              </li>
            ))}
          </ul>
        </aside>

        <main className="app-glow flex min-w-0 flex-1 flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto p-4 md:p-8" role="log" aria-live="polite">
            {messages.length === 0 ? (
              <div className="mx-auto flex min-h-full max-w-3xl flex-col items-center justify-center py-4 text-center">
                <div className="brand-mark mb-5 flex size-14 items-center justify-center rounded-2xl shadow-xl shadow-primary/30">
                  <Bot className="size-7" aria-hidden />
                </div>
                <h2 className="text-balance text-3xl font-semibold tracking-tight md:text-4xl">{t.emptyTitle}</h2>
                <p className="mt-3 max-w-md text-balance text-sm text-muted-foreground md:text-base">{t.emptyBody}</p>
                <div className="mt-8 grid w-full gap-3 md:grid-cols-3">
                  {t.suggestions.map((suggestion, index) => {
                    const Icon = SUGGESTION_ICONS[index]
                    return (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => ask(suggestion)}
                        className="group flex flex-col gap-2 rounded-2xl border bg-card p-4 text-left shadow-sm outline-none transition hover:border-primary/50 hover:shadow-md focus-visible:ring-[3px] focus-visible:ring-ring/50"
                      >
                        <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
                          <Icon className="size-4" aria-hidden />
                          {t.categories[index]}
                        </span>
                        <span className="text-sm leading-snug">{suggestion}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            ) : (
              <div className="mx-auto max-w-3xl space-y-6 pb-4">
                {messages.map((message, index) => (
                  <ChatMessage
                    key={index}
                    {...message}
                    t={t}
                    onRetry={
                      index === messages.length - 1 && lastQuestion ? () => ask(lastQuestion, true) : undefined
                    }
                  />
                ))}
                {loading && (
                  <div className="flex items-center gap-3 md:gap-4">
                    <div aria-hidden className="brand-mark flex size-8 items-center justify-center rounded-xl">
                      <Bot size={16} />
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span aria-hidden className="flex gap-1">
                        {[0, 150, 300].map((delay) => (
                          <span
                            key={delay}
                            className="size-1.5 animate-bounce rounded-full bg-primary"
                            style={{ animationDelay: `${delay}ms` }}
                          />
                        ))}
                      </span>
                      {t.thinking}
                    </div>
                  </div>
                )}
                <div ref={endRef} />
              </div>
            )}
          </div>

          <div className="flex-none px-4 pb-3 pt-1">
            <form
              className="mx-auto flex max-w-3xl items-end gap-2 rounded-3xl border bg-card p-2 shadow-lg shadow-primary/5 transition focus-within:border-primary/50 focus-within:ring-[3px] focus-within:ring-ring/25"
              onSubmit={(e) => {
                e.preventDefault()
                ask(input)
              }}
            >
              <textarea
                aria-label={t.placeholder}
                placeholder={t.placeholder}
                value={input}
                rows={1}
                maxLength={2000}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  // Enter sends, Shift+Enter breaks the line. While an IME is
                  // composing (CJK input), Enter only confirms the composition.
                  if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return
                  e.preventDefault()
                  ask(input)
                }}
                className="field-sizing-content max-h-40 min-h-10 flex-1 resize-none bg-transparent px-3 py-2 text-base outline-none placeholder:text-muted-foreground md:text-[15px]"
              />
              <Button
                type="submit"
                size="icon"
                aria-label={t.send}
                disabled={loading || !input.trim()}
                className="size-10 rounded-full"
              >
                <ArrowUp />
              </Button>
            </form>
            <p className="mt-2 text-center text-[11px] text-muted-foreground">{t.disclaimer}</p>
          </div>
        </main>
      </div>
    </div>
  )
}
