"use client"

import { useState, useRef, useEffect } from "react"
import { mockSendMessage } from "@/services/ai-service"
import type { ChatMessage } from "@/types"
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Skeleton } from "@/components/ui/skeleton"
import {
  MessageCircle,
  Send,
  AlertTriangle,
  ShieldCheck,
  Bot,
  User,
} from "lucide-react"
import { cn } from "@/lib/utils"

export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hello! I'm your Nurture Nest health assistant. I can help answer general questions about pregnancy, symptoms, and wellness. How can I help you today?",
      safetyNote:
        "I provide general information only. Always consult your healthcare provider for personalized medical advice.",
      escalationFlag: false,
      timestamp: new Date().toISOString(),
    },
  ])
  const [input, setInput] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const [showEscalation, setShowEscalation] = useState(false)
  const [mamaOpen, setMamaOpen] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, isTyping])

  async function handleSend() {
    if (!input.trim() || isTyping) return

    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: "user",
      content: input.trim(),
      timestamp: new Date().toISOString(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setIsTyping(true)

    try {
      const response = await mockSendMessage(userMessage.content)

      const assistantMessage: ChatMessage = {
        id: `msg-${Date.now()}-response`,
        role: "assistant",
        content: response.answer,
        safetyNote: response.safetyNote,
        escalationFlag: response.escalationFlag,
        timestamp: new Date().toISOString(),
      }

      setMessages((prev) => [...prev, assistantMessage])

      if (response.escalationFlag) {
        setShowEscalation(true)
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-${Date.now()}-error`,
          role: "assistant",
          content: "I'm sorry, I encountered an error. Please try again.",
          timestamp: new Date().toISOString(),
        },
      ])
    } finally {
      setIsTyping(false)
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const quickPrompts = [
    "What are signs of preeclampsia?",
    "Is headache normal during pregnancy?",
    "When should I go to the ER?",
    "Tips for managing morning sickness",
  ]

  return (
    <div className="flex flex-col gap-4 pb-24 md:pb-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold text-foreground">AI Health Assistant</h1>
          <p className="text-muted-foreground">
            Ask questions about your pregnancy, symptoms, and wellness
          </p>
        </div>
        <Button
          size="sm"
          className="gap-2 bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-md hover:shadow-lg transition-all"
          onClick={() => setMamaOpen(true)}
        >
          🎙️ Talk to MamaCare
        </Button>
      </div>

      {/* Escalation banner */}
      {showEscalation && (
        <Card className="border-destructive bg-destructive/5">
          <CardContent className="flex items-start gap-3 py-4">
            <AlertTriangle className="h-5 w-5 shrink-0 text-destructive" />
            <div className="flex flex-col gap-1">
              <p className="text-sm font-semibold text-foreground">
                Urgent Attention Needed
              </p>
              <p className="text-sm text-muted-foreground">
                Based on your conversation, we recommend contacting your healthcare provider or
                calling 911 immediately if you are experiencing a medical emergency.
              </p>
              <div className="mt-2 flex gap-2">
                <a
                  href="tel:911"
                  className="inline-flex items-center rounded-lg bg-destructive px-3 py-1.5 text-sm font-medium text-destructive-foreground"
                >
                  Call 911
                </a>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowEscalation(false)}
                >
                  Dismiss
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Chat container */}
      <Card className="flex h-[60vh] flex-col border-border md:h-[65vh]">
        <ScrollArea className="flex-1 p-4" ref={scrollRef}>
          <div className="flex flex-col gap-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={cn(
                  "flex gap-3",
                  msg.role === "user" ? "flex-row-reverse" : "flex-row"
                )}
              >
                <div
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                    msg.role === "user"
                      ? "bg-primary"
                      : "bg-accent"
                  )}
                >
                  {msg.role === "user" ? (
                    <User className="h-4 w-4 text-primary-foreground" />
                  ) : (
                    <Bot className="h-4 w-4 text-accent-foreground" />
                  )}
                </div>

                <div
                  className={cn(
                    "flex max-w-[80%] flex-col gap-2",
                    msg.role === "user" ? "items-end" : "items-start"
                  )}
                >
                  <div
                    className={cn(
                      "rounded-2xl px-4 py-2.5 text-sm",
                      msg.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-foreground"
                    )}
                  >
                    {msg.content}
                  </div>

                  {msg.safetyNote && (
                    <div className="flex items-start gap-1.5 rounded-lg bg-accent/50 px-3 py-2 text-xs">
                      <ShieldCheck className="mt-0.5 h-3 w-3 shrink-0 text-primary" />
                      <span className="text-muted-foreground">{msg.safetyNote}</span>
                    </div>
                  )}

                  {msg.escalationFlag && (
                    <div className="flex items-start gap-1.5 rounded-lg bg-destructive/10 px-3 py-2 text-xs">
                      <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0 text-destructive" />
                      <span className="text-destructive">
                        This may require immediate medical attention
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent">
                  <Bot className="h-4 w-4 text-accent-foreground" />
                </div>
                <div className="flex items-center gap-1 rounded-2xl bg-muted px-4 py-3">
                  <Skeleton className="h-2 w-2 rounded-full" />
                  <Skeleton className="h-2 w-2 rounded-full" />
                  <Skeleton className="h-2 w-2 rounded-full" />
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Quick prompts */}
        {messages.length <= 1 && (
          <div className="flex flex-wrap gap-2 border-t border-border px-4 py-3">
            {quickPrompts.map((prompt) => (
              <button
                key={prompt}
                onClick={() => {
                  setInput(prompt)
                  inputRef.current?.focus()
                }}
                className="rounded-full border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
              >
                {prompt}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <div className="flex items-center gap-2 border-t border-border p-4">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
            <MessageCircle className="h-4 w-4 text-primary" />
          </div>
          <Input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your question..."
            disabled={isTyping}
            className="flex-1"
          />
          <Button size="icon" onClick={handleSend} disabled={!input.trim() || isTyping}>
            <Send className="h-4 w-4" />
            <span className="sr-only">Send message</span>
          </Button>
        </div>
      </Card>

      <p className="text-center text-xs text-muted-foreground">
        This AI assistant provides general pregnancy information only. It is not a substitute
        for professional medical advice. Always consult your healthcare provider.
      </p>

      {/* MamaCare Voice Popup */}
      <Dialog open={mamaOpen} onOpenChange={setMamaOpen}>
        <DialogContent className="sm:max-w-[460px] p-0 overflow-hidden">
          <DialogHeader className="px-6 pt-5 pb-3">
            <DialogTitle className="flex items-center gap-2 text-foreground">
              🎙️ Talk to MamaCare
            </DialogTitle>
          </DialogHeader>
          <div className="w-full" style={{ height: 600 }}>
            <iframe
              src="https://9a7f-138-238-254-99.ngrok-free.app/conversation"
              className="h-full w-full border-0"
              allow="microphone; camera; autoplay"
              title="MamaCare Voice Assistant"
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
