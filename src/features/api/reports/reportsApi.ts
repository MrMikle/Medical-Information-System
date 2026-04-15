import { createApi } from "@reduxjs/toolkit/query/react"

import { baseQuery } from "../baseQuery"

export interface ReportFilters {
    start: string
    end: string
    icdRoots?: string[]
}

export interface ReportRecord {
    patientName: string
    patientBirthdate: string
    gender: string
    visitsByRoot: Record<string, number>
}

export interface ReportResponse {
    filters: ReportFilters
    records: ReportRecord[]
    summaryByRoot: Record<string, number>
}

export const reportsApi = createApi({
    reducerPath: "reportsApi",

    baseQuery,

    tagTypes: ["Report"],

    endpoints: builder => ({
        getReport: builder.query<ReportResponse, ReportFilters>({
            query: params => {
                const searchParams = new URLSearchParams()

                searchParams.append("start", params.start)
                searchParams.append("end", params.end)

                params.icdRoots?.forEach(id => {
                    searchParams.append("icdRoots", id)
                })

                return {
                    url: `/report/icdrootsreport?${searchParams.toString()}`,
                }
            },

            providesTags: ["Report"],
        }),
    }),
})

export const { useGetReportQuery, useLazyGetReportQuery } = reportsApi
