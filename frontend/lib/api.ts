const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"

export interface HistoryItem {
  id: number
  user_query: string
  bot_response: string
  timestamp: string
}

export class ApiError extends Error {
  constructor(readonly status: number) {
    super(`Request failed with status ${status}`)
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, init)
  if (!res.ok) throw new ApiError(res.status)
  return res.json() as Promise<T>
}

export const getHistory = () => request<HistoryItem[]>("/history")

export const sendMessage = (message: string, language: string) =>
  request<{ answer: string }>("/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, language }),
  })
