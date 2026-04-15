import { createApi } from "@reduxjs/toolkit/query/react"

import { baseQuery } from "../baseQuery"

export interface Patient {
    id: string
    createTime: string
    name: string
    birthday: string
    gender: string
}

export interface Pagination {
    size: number
    count: number
    current: number
}

export interface PatientsResponse {
    patients: Patient[]
    pagination: Pagination
}

export interface CreatePatientDto {
    name: string
    gender: "Male" | "Female"
    birthday: string
}

export interface PatientsFilters {
    page?: number
    size?: number
    name?: string
    conclusions?: string
    onlyMine?: boolean
    scheduledVisits?: boolean
    sorting?: string
}

export const patientsApi = createApi({
    reducerPath: "patientsApi",
    baseQuery,

    endpoints: builder => ({
        getPatients: builder.query<PatientsResponse, PatientsFilters>({
            query: filters => ({
                url: "/patient",
                params: filters,
            }),
        }),

        getPatientById: builder.query<Patient, string>({
            query: id => `/patient/${id}`,
        }),

        createPatient: builder.mutation<string, CreatePatientDto>({
            query: body => ({
                url: "/patient",
                method: "POST",
                body,
            }),
        }),
    }),
})

export const { useGetPatientsQuery, useGetPatientByIdQuery, useCreatePatientMutation } = patientsApi
