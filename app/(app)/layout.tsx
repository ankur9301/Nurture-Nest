"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { AppShell } from "@/components/app-shell"
import { EmergencyButton } from "@/components/emergency-button"
import { Skeleton } from "@/components/ui/skeleton"

export default function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login")
    }
  }, [status, router])

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Skeleton className="h-12 w-12 rounded-xl" />
          <Skeleton className="h-4 w-32" />
        </div>
      </div>
    )
  }

  if (!session) return null

  return (
    <>
      <AppShell>{children}</AppShell>
      <EmergencyButton />
    </>
  )
}


// "use client"

// import { useEffect } from "react"
// import { useRouter } from "next/navigation"
// import { useAuth } from "@/hooks/use-auth"
// import { AppShell } from "@/components/app-shell"
// import { EmergencyButton } from "@/components/emergency-button"
// import { Skeleton } from "@/components/ui/skeleton"

// export default function AppLayout({ children }: { children: React.ReactNode }) {
//   const { isAuthenticated, isLoading } = useAuth()
//   const router = useRouter()

//   useEffect(() => {
//     if (!isLoading && !isAuthenticated) {
//       router.push("/login")
//     }
//   }, [isAuthenticated, isLoading, router])

//   if (isLoading) {
//     return (
//       <div className="flex min-h-screen items-center justify-center bg-background">
//         <div className="flex flex-col items-center gap-4">
//           <Skeleton className="h-12 w-12 rounded-xl" />
//           <Skeleton className="h-4 w-32" />
//         </div>
//       </div>
//     )
//   }

//   if (!isAuthenticated) {
//     return null
//   }

//   return (
//     <>
//       <AppShell>{children}</AppShell>
//       <EmergencyButton />
//     </>
//   )
// }
