import { create } from "zustand"

interface FitnessState {
  raw: any
  week: any[]
  setData: (raw: any, parsed: any[]) => void
}

export const useFitnessStore = create<FitnessState>((set) => ({
  raw: null,
  week: [],
  setData: (raw, parsed) => {
    console.log("🔥 STORING WEEK:", parsed)
    set({ raw, week: parsed })
  },
}))



// import { create } from "zustand"

// interface FitnessState {
//   data: any[]
//   setData: (data: any[]) => void
// }

// export const useFitnessStore = create<FitnessState>((set) => ({
//   data: [],
//   setData: (data) => set({ data }),
// }))