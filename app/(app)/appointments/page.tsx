"use client"

import { useState, useEffect, useCallback } from "react"
import { mockGetAppointments, mockBookAppointment } from "@/services/appointment-service"
import type { Appointment } from "@/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { toast } from "sonner"
import {
  CalendarDays,
  Clock,
  Plus,
  Stethoscope,
  FileText,
  CheckCircle,
  Calendar,
  User,
} from "lucide-react"
import { cn } from "@/lib/utils"

const appointmentTypeIcons: Record<string, typeof Stethoscope> = {
  checkup: Stethoscope,
  ultrasound: FileText,
  lab: FileText,
  consultation: User,
}

const appointmentTypeColors: Record<string, string> = {
  checkup: "bg-primary/10 text-primary",
  ultrasound: "bg-chart-2/10 text-chart-2",
  lab: "bg-chart-3/10 text-chart-3",
  consultation: "bg-chart-4/10 text-chart-4",
}

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const [bookingOpen, setBookingOpen] = useState(false)
  const [isDoctorView, setIsDoctorView] = useState(false)

  // Booking form
  const [bookTitle, setBookTitle] = useState("")
  const [bookDoctor, setBookDoctor] = useState("")
  const [bookDate, setBookDate] = useState("")
  const [bookTime, setBookTime] = useState("")
  const [bookType, setBookType] = useState<Appointment["type"]>("checkup")
  const [bookingLoading, setBookingLoading] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    const data = await mockGetAppointments()
    setAppointments(data)
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function handleBook(e: React.FormEvent) {
    e.preventDefault()
    setBookingLoading(true)
    const newApt = await mockBookAppointment({
      title: bookTitle,
      doctor: bookDoctor,
      date: bookDate,
      time: bookTime,
      type: bookType,
    })
    setAppointments((prev) => [...prev, newApt])
    toast.success("Appointment booked successfully")
    setBookingOpen(false)
    setBookTitle("")
    setBookDoctor("")
    setBookDate("")
    setBookTime("")
    setBookType("checkup")
    setBookingLoading(false)
  }

  const upcoming = appointments.filter((a) => a.status === "upcoming")
  const completed = appointments.filter((a) => a.status === "completed")

  function AppointmentCard({ apt }: { apt: Appointment }) {
    const Icon = appointmentTypeIcons[apt.type] || Stethoscope
    const colorClass = appointmentTypeColors[apt.type] || "bg-muted text-muted-foreground"

    return (
      <Card className="border-border transition-shadow hover:shadow-md">
        <CardContent className="flex items-start gap-4 py-4">
          <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", colorClass)}>
            <Icon className="h-5 w-5" />
          </div>
          <div className="flex flex-1 flex-col gap-1">
            <div className="flex items-start justify-between">
              <p className="font-semibold text-foreground">{apt.title}</p>
              <Badge
                variant={apt.status === "upcoming" ? "default" : "secondary"}
                className="text-xs"
              >
                {apt.status === "upcoming" ? "Upcoming" : "Completed"}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">{apt.doctor}</p>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <CalendarDays className="h-3 w-3" />
                {new Date(apt.date).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {apt.time}
              </span>
            </div>
            {apt.notes && (
              <p className="mt-2 rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
                {apt.notes}
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="flex flex-col gap-6 pb-24 md:pb-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold text-foreground">Appointments</h1>
          <p className="text-muted-foreground">Manage your prenatal care schedule</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsDoctorView(!isDoctorView)}
            className="gap-2"
          >
            <Stethoscope className="h-4 w-4" />
            {isDoctorView ? "Patient View" : "Doctor View"}
          </Button>
          <Dialog open={bookingOpen} onOpenChange={setBookingOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="gap-2">
                <Plus className="h-4 w-4" />
                Book Appointment
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="text-foreground">Book an Appointment</DialogTitle>
                <DialogDescription>Schedule a new prenatal care visit</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleBook} className="flex flex-col gap-4 pt-2">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="title">Appointment title</Label>
                  <Input
                    id="title"
                    value={bookTitle}
                    onChange={(e) => setBookTitle(e.target.value)}
                    placeholder="e.g., Prenatal Checkup"
                    required
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="doctor">Doctor</Label>
                  <Input
                    id="doctor"
                    value={bookDoctor}
                    onChange={(e) => setBookDoctor(e.target.value)}
                    placeholder="e.g., Dr. Sarah Chen"
                    required
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="date">Date</Label>
                    <Input
                      id="date"
                      type="date"
                      value={bookDate}
                      onChange={(e) => setBookDate(e.target.value)}
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="time">Time</Label>
                    <Input
                      id="time"
                      type="time"
                      value={bookTime}
                      onChange={(e) => setBookTime(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="type">Type</Label>
                  <Select value={bookType} onValueChange={(v) => setBookType(v as Appointment["type"])}>
                    <SelectTrigger id="type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="checkup">Checkup</SelectItem>
                      <SelectItem value="ultrasound">Ultrasound</SelectItem>
                      <SelectItem value="lab">Lab Work</SelectItem>
                      <SelectItem value="consultation">Consultation</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button type="submit" className="w-full" disabled={bookingLoading}>
                  {bookingLoading ? "Booking..." : "Confirm Booking"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {isDoctorView ? (
        <DoctorDashboard appointments={appointments} />
      ) : (
        <Tabs defaultValue="upcoming" className="w-full">
          <TabsList className="mb-4">
            <TabsTrigger value="upcoming" className="gap-2">
              <Calendar className="h-4 w-4" />
              Upcoming ({upcoming.length})
            </TabsTrigger>
            <TabsTrigger value="completed" className="gap-2">
              <CheckCircle className="h-4 w-4" />
              Completed ({completed.length})
            </TabsTrigger>
          </TabsList>
          <TabsContent value="upcoming" className="flex flex-col gap-3">
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-28 w-full rounded-xl" />
              ))
            ) : upcoming.length === 0 ? (
              <Card className="border-border">
                <CardContent className="flex flex-col items-center gap-2 py-12 text-center">
                  <Calendar className="h-10 w-10 text-muted-foreground" />
                  <p className="font-medium text-foreground">No upcoming appointments</p>
                  <p className="text-sm text-muted-foreground">
                    Book your next prenatal visit to stay on track
                  </p>
                </CardContent>
              </Card>
            ) : (
              upcoming.map((apt) => <AppointmentCard key={apt.id} apt={apt} />)
            )}
          </TabsContent>
          <TabsContent value="completed" className="flex flex-col gap-3">
            {loading ? (
              Array.from({ length: 2 }).map((_, i) => (
                <Skeleton key={i} className="h-28 w-full rounded-xl" />
              ))
            ) : completed.length === 0 ? (
              <Card className="border-border">
                <CardContent className="flex flex-col items-center gap-2 py-12 text-center">
                  <CheckCircle className="h-10 w-10 text-muted-foreground" />
                  <p className="font-medium text-foreground">No completed appointments</p>
                </CardContent>
              </Card>
            ) : (
              completed.map((apt) => <AppointmentCard key={apt.id} apt={apt} />)
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  )
}

function DoctorDashboard({ appointments }: { appointments: Appointment[] }) {
  const [noteText, setNoteText] = useState("")

  return (
    <div className="flex flex-col gap-4">
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-foreground">
            <Stethoscope className="h-5 w-5 text-primary" />
            Provider Dashboard
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-lg bg-muted p-4">
              <p className="text-xs text-muted-foreground">Total Appointments</p>
              <p className="text-2xl font-bold text-foreground">{appointments.length}</p>
            </div>
            <div className="rounded-lg bg-primary/5 p-4">
              <p className="text-xs text-muted-foreground">Upcoming</p>
              <p className="text-2xl font-bold text-primary">
                {appointments.filter((a) => a.status === "upcoming").length}
              </p>
            </div>
            <div className="rounded-lg bg-accent p-4">
              <p className="text-xs text-muted-foreground">Completed</p>
              <p className="text-2xl font-bold text-accent-foreground">
                {appointments.filter((a) => a.status === "completed").length}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label>Add Clinical Note</Label>
            <textarea
              className="min-h-[100px] rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              placeholder="Enter clinical notes..."
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
            />
            <Button
              size="sm"
              className="self-end"
              onClick={() => {
                toast.success("Note saved")
                setNoteText("")
              }}
            >
              Save Note
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-sm text-foreground">Patient Symptom Log Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between rounded-lg bg-muted px-3 py-2">
              <span className="text-sm text-foreground">Average mood this week</span>
              <Badge variant="secondary">3.8 / 5</Badge>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-muted px-3 py-2">
              <span className="text-sm text-foreground">Average sleep</span>
              <Badge variant="secondary">6.5 hrs</Badge>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-muted px-3 py-2">
              <span className="text-sm text-foreground">Red flags this week</span>
              <Badge variant="destructive">0</Badge>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-muted px-3 py-2">
              <span className="text-sm text-foreground">AI escalation flags</span>
              <Badge variant="destructive">0</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
