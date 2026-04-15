import { fetchBaseQuery } from "@reduxjs/toolkit/query/react"

const rawBaseQuery = fetchBaseQuery({
    baseUrl: "https://mis-api.kreosoft.space/api",

    prepareHeaders: headers => {
        const token = localStorage.getItem("token")

        if (token) {
            headers.set("Authorization", `Bearer ${token}`)
        }

        headers.set("Accept", "application/json")

        return headers
    },
})

export const baseQuery = async (args: any, api: any, extraOptions: any) => {
    const result = await rawBaseQuery(args, api, extraOptions)

    if (result.error?.status === 401) {
        localStorage.clear()

        window.location.href = "/"
    }

    return result
}
