import { createApi } from "@reduxjs/toolkit/query/react"

import { baseQuery } from "../baseQuery"
import type { Pagination } from "../patients/patientsApi"

export interface Diagnosis {
    id: string
    createTime: string
    code: string
    name: string
    description: string
    type: "Main" | "Concomitant" | "Complication"
}

export interface InspectionFull {
    id: string
    createTime: string
    date: string
    anamnesis: string
    complaints: string
    treatment: string
    conclusion: "Disease" | "Recovery" | "Death"
    nextVisitDate?: string
    deathDate?: string

    patient: {
        id: string
        name: string
        birthday: string
        gender: "Male" | "Female"
    }

    doctor: {
        id: string
        name: string
    }

    diagnoses: Diagnosis[]

    consultations: {
        id: string
        speciality: {
            id: string
            name: string
        }
        rootComment: {
            id: string
            content: string
            author: {
                name: string
            }
            modifyTime: string
        } | null
        commentsNumber: number
    }[]
}

export interface Inspection {
    id: string
    createTime: string
    previousId?: string | null

    date: string
    conclusion: "Disease" | "Recovery" | "Death"

    doctorId: string
    doctor: string

    patientId: string
    patient: string

    diagnosis: Diagnosis

    hasChain: boolean
    hasNested: boolean
}

export interface InspectionsResponse {
    inspections: Inspection[]
    pagination: Pagination
}

export interface CreateInspectionPayload {
    date: string
    anamnesis: string
    complaints: string
    treatment: string
    conclusion: "Disease" | "Recovery" | "Death"
    nextVisitDate?: string | null
    deathDate?: string | null
    previousInspectionId?: string | null
    diagnoses: {
        icdDiagnosisId: string
        description: string
        type: "Main" | "Concomitant" | "Complication"
    }[]
    consultations?: {
        specialityId: string
        comment: {
            content: string
        }
    }[]
}

export interface UpdateInspectionPayload {
    anamnesis: string
    complaints: string
    treatment: string
    conclusion: "Disease" | "Recovery" | "Death"
    nextVisitDate?: string | null
    deathDate?: string | null
    diagnoses: {
        icdDiagnosisId: string
        description: string
        type: "Main" | "Concomitant" | "Complication"
    }[]
}

export interface InspectionShort {
    id: string
    createTime: string
    date: string
    diagnosis: Diagnosis
}

export const inspectionsApi = createApi({
    reducerPath: "inspectionsApi",
    baseQuery,
    tagTypes: ["Inspections", "Inspection"],

    endpoints: builder => ({
        getInspections: builder.query<
            InspectionsResponse,
            { id: string; page: number; size: number; grouped?: boolean; icdRoots?: string[] }
        >({
            query: ({ id, ...params }) => ({
                url: `/patient/${id}/inspections`,
                params,
            }),
            providesTags: ["Inspections"],
        }),

        getInspectionChain: builder.query<Inspection[], string>({
            query: inspectionId => `/inspection/${inspectionId}/chain`,
        }),

        createInspection: builder.mutation<
            InspectionFull,
            { patientId: string; data: CreateInspectionPayload }
        >({
            query: ({ patientId, data }) => ({
                url: `/patient/${patientId}/inspections`,
                method: "POST",
                body: data,
            }),
            invalidatesTags: ["Inspections"],
        }),

        searchInspections: builder.query<
            InspectionShort[],
            { patientId: string; request?: string }
        >({
            query: ({ patientId, request }) => ({
                url: `/patient/${patientId}/inspections/search`,
                params: { request },
            }),
        }),

        getInspectionById: builder.query<InspectionFull, string>({
            query: id => `/inspection/${id}`,
            providesTags: (_r, _e, id) => [{ type: "Inspection", id }],
        }),

        updateInspection: builder.mutation<
            InspectionFull,
            { id: string; data: UpdateInspectionPayload }
        >({
            query: ({ id, data }) => ({
                url: `/inspection/${id}`,
                method: "PUT",
                body: data,
            }),
            invalidatesTags: (_r, _e, arg) => ["Inspections", { type: "Inspection", id: arg.id }],
        }),
    }),
})

export const {
    useGetInspectionsQuery,
    useLazyGetInspectionChainQuery,
    useCreateInspectionMutation,
    useSearchInspectionsQuery,
    useLazySearchInspectionsQuery,
    useGetInspectionByIdQuery,
    useUpdateInspectionMutation,
} = inspectionsApi
