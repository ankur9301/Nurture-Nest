export function parseFitnessData(raw: any) {
  // Guard clause: if API fails or returns no data
  if (!raw || !raw.bucket) {
    console.warn("No fitness data buckets found in raw response.");
    return [];
  }

  return raw.bucket.map((bucket: any) => {
    const startTime = Number(bucket.startTimeMillis);
    const date = new Date(startTime);
    
    // Initialize defaults
    let steps = 0;
    let sleepMillis = 0;
    let avgHeartRate = 0;
    let avgSpo2 = 0;

    // Safety check for datasets
    if (bucket.dataset) {
      bucket.dataset.forEach((dataset: any) => {
        dataset.point?.forEach((point: any) => {
          
          // 1. Steps (Integer)
          if (point.dataTypeName === "com.google.step_count.delta") {
            steps += point.value?.[0]?.intVal || 0;
          }

          // 2. Heart Rate (Summary Format)
          // Your logs show Google returns an array: [Average, Max, Min]
          if (point.dataTypeName === "com.google.heart_rate.summary") {
            const bpmAverage = point.value?.[0]?.fpVal || 0;
            if (bpmAverage > 0) avgHeartRate = Math.round(bpmAverage);
          } 
          // Fallback in case Google sends individual BPM points
          else if (point.dataTypeName === "com.google.heart_rate.bpm") {
            const bpm = point.value?.[0]?.fpVal || 0;
            if (bpm > 0) avgHeartRate = Math.round(bpm);
          }

          // 3. Sleep (Nanos to Millis)
          if (point.dataTypeName === "com.google.sleep.segment") {
            const start = Number(point.startTimeNanos) || 0;
            const end = Number(point.endTimeNanos) || 0;
            if (end > start) {
              sleepMillis += (end - start) / 1_000_000;
            }
          }

          // 4. Oxygen Saturation (Summary or Single Point)
          if (point.dataTypeName === "com.google.oxygen_saturation" || 
              point.dataTypeName === "com.google.oxygen_saturation.summary") {
            const spo2 = point.value?.[0]?.fpVal || 0;
            if (spo2 > 0) avgSpo2 = Math.round(spo2);
          }
        });
      });
    }

    // Final calculations for the day object
    return {
      date: date.toISOString().split('T')[0], // YYYY-MM-DD
      day: date.toLocaleDateString("en-US", { weekday: "short" }), // e.g., "Mon"
      steps: steps,
      avgHeartRate: avgHeartRate,
      avgSpo2: avgSpo2,
      sleepHours: sleepMillis > 0 ? +(sleepMillis / 3600000).toFixed(1) : 0,
    };
  });
}


// export function parseFitnessData(raw: any) {
//   if (!raw?.bucket) return []

//   return raw.bucket.map((bucket: any) => {
//     const date = new Date(parseInt(bucket.startTimeMillis))

//     let steps = 0
//     let heartRates: number[] = []
//     let sleepMillis = 0

//     bucket.dataset.forEach((dataset: any) => {
//       dataset.point?.forEach((point: any) => {
//         const type = point.dataTypeName

//         if (type === "com.google.step_count.delta") {
//           steps += point.value?.[0]?.intVal || 0
//         }

//         if (type === "com.google.heart_rate.bpm") {
//           if (point.value?.[0]?.fpVal)
//             heartRates.push(point.value[0].fpVal)
//         }

//         if (type === "com.google.sleep.segment") {
//           const start = parseInt(point.startTimeNanos) / 1_000_000
//           const end = parseInt(point.endTimeNanos) / 1_000_000
//           sleepMillis += end - start
//         }
//       })
//     })

//     const avgHeartRate =
//       heartRates.length > 0
//         ? Math.round(
//             heartRates.reduce((a, b) => a + b, 0) / heartRates.length
//           )
//         : 0

//     const sleepHours = +(sleepMillis / (1000 * 60 * 60)).toFixed(1)

//     return {
//       day: date.toLocaleDateString("en-US", { weekday: "short" }),
//       steps,
//       heartRate: avgHeartRate,
//       sleepHours,
//     }
//   })
// }