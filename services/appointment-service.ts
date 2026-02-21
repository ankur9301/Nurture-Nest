import type { Appointment, Doctor } from "@/types"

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

export const mockDoctors: Doctor[] = [
  {
    id: "doc-1",
    name: "Dr. Sarah Chen",
    specialization: "OB-GYN",
    hospital: "Howard University Hospital",
    location: "Washington, DC",
    inArea: true,
    rating: 4.9,
    reviewCount: 234,
    yearsExperience: 15,
    availableDays: ["Mon", "Tue", "Wed", "Thu"],
    avatarInitials: "SC",
    bio: "Board-certified OB-GYN with a focus on high-risk pregnancies and culturally sensitive maternal care.",
  },
  {
    id: "doc-2",
    name: "Dr. Maria Rodriguez",
    specialization: "Maternal-Fetal Medicine",
    hospital: "MedStar Washington Hospital",
    location: "Washington, DC",
    inArea: true,
    rating: 4.8,
    reviewCount: 189,
    yearsExperience: 20,
    availableDays: ["Mon", "Wed", "Fri"],
    avatarInitials: "MR",
    bio: "Perinatologist specializing in managing complex pregnancies including gestational diabetes and preeclampsia.",
  },
  {
    id: "doc-3",
    name: "Dr. Angela Williams",
    specialization: "OB-GYN",
    hospital: "Providence Hospital",
    location: "Washington, DC",
    inArea: true,
    rating: 4.7,
    reviewCount: 312,
    yearsExperience: 12,
    availableDays: ["Tue", "Wed", "Thu", "Fri"],
    avatarInitials: "AW",
    bio: "Passionate advocate for reducing Black maternal mortality rates with a patient-first approach.",
  },
  {
    id: "doc-4",
    name: "Tanya Brooks, CNM",
    specialization: "Midwife",
    hospital: "BirthCare Midwifery Center",
    location: "Silver Spring, MD",
    inArea: true,
    rating: 5.0,
    reviewCount: 147,
    yearsExperience: 10,
    availableDays: ["Mon", "Tue", "Thu", "Sat"],
    avatarInitials: "TB",
    bio: "Certified nurse-midwife providing holistic, personalized prenatal and birthing care.",
  },
  {
    id: "doc-5",
    name: "Dr. James Okafor",
    specialization: "Pediatrician",
    hospital: "Children's National Hospital",
    location: "Washington, DC",
    inArea: true,
    rating: 4.9,
    reviewCount: 410,
    yearsExperience: 18,
    availableDays: ["Mon", "Tue", "Wed", "Fri"],
    avatarInitials: "JO",
    bio: "Pediatrician preparing families for postpartum newborn care, feeding strategies, and infant wellness.",
  },
  {
    id: "doc-6",
    name: "Lisa Grant, IBCLC",
    specialization: "Lactation Consultant",
    hospital: "MomWell Clinic",
    location: "Bethesda, MD",
    inArea: true,
    rating: 4.8,
    reviewCount: 98,
    yearsExperience: 8,
    availableDays: ["Tue", "Wed", "Sat"],
    avatarInitials: "LG",
    bio: "International Board-Certified Lactation Consultant helping new mothers navigate breastfeeding challenges.",
  },
  {
    id: "doc-7",
    name: "Dr. Priya Patel",
    specialization: "OB-GYN",
    hospital: "Johns Hopkins Hospital",
    location: "Baltimore, MD",
    inArea: false,
    rating: 4.9,
    reviewCount: 520,
    yearsExperience: 22,
    availableDays: ["Mon", "Wed", "Thu"],
    avatarInitials: "PP",
    bio: "Award-winning OB-GYN specializing in minimally invasive surgery and prenatal diagnostics.",
  },
  {
    id: "doc-8",
    name: "Dr. Rachel Kim",
    specialization: "Maternal-Fetal Medicine",
    hospital: "University of Virginia Medical Center",
    location: "Charlottesville, VA",
    inArea: false,
    rating: 4.7,
    reviewCount: 176,
    yearsExperience: 14,
    availableDays: ["Tue", "Thu", "Fri"],
    avatarInitials: "RK",
    bio: "Expert in fetal imaging, genetic counseling, and high-risk pregnancy management.",
  },
  {
    id: "doc-9",
    name: "Kesha Moore, CD",
    specialization: "Doula",
    hospital: "Black Mothers United",
    location: "Richmond, VA",
    inArea: false,
    rating: 5.0,
    reviewCount: 63,
    yearsExperience: 6,
    availableDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    avatarInitials: "KM",
    bio: "Certified doula dedicated to providing emotional and physical support through pregnancy, birth, and postpartum.",
  },
  {
    id: "doc-10",
    name: "Dr. David Hernandez",
    specialization: "Pediatrician",
    hospital: "INOVA Fairfax Hospital",
    location: "Fairfax, VA",
    inArea: false,
    rating: 4.6,
    reviewCount: 289,
    yearsExperience: 16,
    availableDays: ["Mon", "Wed", "Fri"],
    avatarInitials: "DH",
    bio: "Family-focused pediatrician with expertise in newborn care, developmental screenings, and immunization programs.",
  },
]

export async function mockGetAppointments(): Promise<Appointment[]> {
  await new Promise((resolve) => setTimeout(resolve, 400))
  return mockAppointments
}

export async function mockGetDoctors(): Promise<Doctor[]> {
  await new Promise((resolve) => setTimeout(resolve, 300))
  return mockDoctors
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
