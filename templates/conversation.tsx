"use client"

import { useMemo, useState } from "react"
import { Bot, MessageCircle, Mic, PhoneOff, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

type ConversationStatus = "ready" | "connecting" | "connected" | "speaking" | "ended"

const statusTextMap: Record<ConversationStatus, string> = {
  ready: "Ready to chat",
  connecting: "Connecting…",
  connected: "Listening…",
  speaking: "MamaCare is talking…",
  ended: "Chat ended",
}

const tips = [
  "Ask me about symptoms, nutrition, or exercises",
  "I can help you prepare questions for your doctor",
  "Need relaxation tips? Just ask!",
]

const starterMessages = [
  {
    id: "welcome-1",
    role: "assistant" as const,
    label: "🌸 MamaCare",
    content: "Hi there, Mama! I’m here to support your pregnancy journey. Tap the mic to begin.",
  },
]

export function MamaCareConversationTemplate() {
  const [status, setStatus] = useState<ConversationStatus>("ready")
  const [messages, setMessages] = useState(starterMessages)

  const showTyping = status === "speaking"

  const visualizerBars = useMemo(() => Array.from({ length: 11 }), [])

  function toggleConversation() {
    if (status === "connected" || status === "speaking" || status === "connecting") {
      setStatus("ended")
      return
    }

    setStatus("connecting")
    setTimeout(() => {
      setStatus("connected")
      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          label: "🌸 MamaCare",
          content: "Voice session ready. Ask anything about symptoms, milestones, wellness, or your care plan.",
        },
      ])
    }, 600)
  }

  return (
    <div className="flex h-screen flex-col bg-background text-foreground">
      <header className="flex items-center justify-between border-b border-border bg-card px-5 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-lg">🤰</div>
          <div className="flex flex-col">
            <h1 className="text-sm font-semibold">MamaCare</h1>
            <p className="text-xs text-muted-foreground">{statusTextMap[status]}</p>
          </div>
        </div>
        <Button variant="destructive" size="sm" onClick={() => setStatus("ended")}>
          <PhoneOff className="mr-1 h-4 w-4" /> End Chat
        </Button>
      </header>

      <main className="flex-1 overflow-y-auto px-4 py-5">
        <div className="mx-auto flex w-full max-w-md flex-col gap-3">
          {messages.map((message) => (
            <div
              key={message.id}
              className={message.role === "assistant" ? "self-start" : "self-end"}
            >
              <Card className={message.role === "assistant" ? "border-border" : "border-primary/30 bg-primary text-primary-foreground"}>
                <CardContent className="py-3">
                  <p className={message.role === "assistant" ? "mb-1 text-[11px] font-semibold text-primary" : "mb-1 text-[11px] font-semibold text-primary-foreground/80"}>
                    {message.label}
                  </p>
                  <p className="text-sm">{message.content}</p>
                </CardContent>
              </Card>
            </div>
          ))}

          {showTyping && (
            <div className="self-start rounded-xl border border-border bg-card px-3 py-2">
              <div className="flex items-center gap-1">
                <span className="h-2 w-2 animate-pulse rounded-full bg-primary/60" />
                <span className="h-2 w-2 animate-pulse rounded-full bg-primary/60 [animation-delay:120ms]" />
                <span className="h-2 w-2 animate-pulse rounded-full bg-primary/60 [animation-delay:240ms]" />
              </div>
            </div>
          )}

          <Card className="mt-2 border-border bg-muted/40">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Quick prompts</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {tips.map((tip) => (
                <p key={tip} className="text-xs text-muted-foreground">• {tip}</p>
              ))}
            </CardContent>
          </Card>
        </div>
      </main>

      <footer className="border-t border-border bg-card px-5 py-4">
        <div className="mx-auto flex w-full max-w-md flex-col items-center gap-3">
          <div className="flex h-6 items-end gap-1">
            {visualizerBars.map((_, index) => (
              <span
                key={index}
                className="w-1 rounded-full bg-primary/60"
                style={{ height: `${6 + ((index % 4) + 1) * (status === "connected" || status === "speaking" ? 4 : 1)}px` }}
              />
            ))}
          </div>
          <Button
            size="icon"
            className="h-16 w-16 rounded-full"
            onClick={toggleConversation}
          >
            <Mic className="h-6 w-6" />
          </Button>
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <MessageCircle className="h-3.5 w-3.5" />
            {status === "connected" || status === "speaking" ? "Tap to end" : "Tap to start talking"}
          </p>
        </div>
      </footer>
    </div>
  )
}

export default MamaCareConversationTemplate
