import { NextRequest } from "next/server"

export async function GET(req: NextRequest) {
    const response = await fetch(
        "https://inartistic-cristopher-certifiable.ngrok-free.dev/api/signed-url",
        {
            headers: {
                "ngrok-skip-browser-warning": "true",
            },
        }
    )

    const data = await response.json()

    return new Response(JSON.stringify(data), {
        headers: {
            "Content-Type": "application/json",
        },
    })
}
