"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const features = [
  { icon: "💬", title: "Natural voice chat", description: "Just speak, she listens" },
  { icon: "🩺", title: "Pregnancy guidance", description: "Symptoms, milestones, nutrition" },
  { icon: "🧘", title: "Wellness support", description: "Relaxation, sleep tips, exercises" },
  { icon: "💕", title: "Emotional support", description: "A caring friend, always here" },
]

export function MamaCareIndexTemplate() {
  function openChat() {
    window.open("/conversation", "mamacare", "width=420,height=680,resizable=yes,scrollbars=no")
  }

  return (
    <div className="min-h-screen bg-background px-6 py-10 text-foreground">
      <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-5">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-accent text-4xl">🌸</div>
        <h1 className="text-4xl font-bold tracking-tight">
          Mama<span className="text-primary">Care</span>
        </h1>
        <p className="max-w-md text-center text-muted-foreground">
          Your gentle AI pregnancy companion. Talk naturally about symptoms, nutrition, wellness, or how you’re feeling today.
        </p>

        <Button size="lg" className="w-full max-w-xs" onClick={openChat}>
          🎙️ Start Talking
        </Button>

        <div className="mt-2 grid w-full gap-3">
          {features.map((feature) => (
            <Card key={feature.title} className="border-border">
              <CardContent className="flex items-center gap-3 py-4">
                <span className="text-xl">{feature.icon}</span>
                <div className="text-sm">
                  <span className="font-semibold text-foreground">{feature.title}</span>
                  <span className="text-muted-foreground"> — {feature.description}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="w-full border-border bg-muted/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">React / mobile usage</CardTitle>
          </CardHeader>
          <CardContent>
            <code className="block rounded-md bg-background px-3 py-2 text-xs text-muted-foreground">
              window.open('/conversation', 'mamacare', 'width=420,height=680')
            </code>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default MamaCareIndexTemplate
