import type { Appointment } from "@/types"

const mockAppointments: Appointment[] = [
  {
    id: "apt-1",
    title: "Prenatal Checkup",
    doctor: "Dr. Sarah Chen",
    date: "2026-03-05",
    time: "10:00 AM",
    type: "checkup",
    status: "upcoming",
  },
  {
    id: "apt-2",
    title: "Anatomy Scan",
    doctor: "Dr. Maria Rodriguez",
    date: "2026-03-12",
    time: "2:00 PM",
    type: "ultrasound",
    status: "upcoming",
  },
  {
    id: "apt-3",
    title: "Blood Work",
    doctor: "Lab Technician",
    date: "2026-03-18",
    time: "9:30 AM",
    type: "lab",
    status: "upcoming",
  },
  {
    id: "apt-4",
    title: "OB Consultation",
    doctor: "Dr. Sarah Chen",
    date: "2026-02-15",
    time: "11:00 AM",
    type: "consultation",
    status: "completed",
    notes: "All vitals normal. Baby is growing well.",
  },
  {
    id: "apt-5",
    title: "First Trimester Screening",
    doctor: "Dr. Maria Rodriguez",
    date: "2026-02-01",
    time: "3:00 PM",
    type: "lab",
    status: "completed",
    notes: "Screening results normal. No additional tests needed.",
  },
]

export async function mockGetAppointments(): Promise<Appointment[]> {
  await new Promise((resolve) => setTimeout(resolve, 400))
  return mockAppointments
}

export async function mockBookAppointment(
  appointment: Omit<Appointment, "id" | "status">
): Promise<Appointment> {
  await new Promise((resolve) => setTimeout(resolve, 600))
  return {
    ...appointment,
    id: `apt-${Date.now()}`,
    status: "upcoming",
  }
}

export async function mockCancelAppointment(id: string): Promise<{ success: boolean }> {
  await new Promise((resolve) => setTimeout(resolve, 400))
  return { success: true }
}
