import { createApi } from "@reduxjs/toolkit/query/react"

import { baseQuery } from "../baseQuery"

export interface Diagnosis {
    id: string
    createTime: string
    code: string
    name: string
    description: string
    type: "Main" | "Concomitant" | "Complication"
}

export interface ConsultationInspection {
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

export interface Pagination {
    size: number
    count: number
    current: number
}

export interface ConsultationsResponse {
    inspections: ConsultationInspection[]
    pagination: Pagination
}

export interface Comment {
    id: string
    createTime: string
    modifiedDate: string
    content: string
    authorId: string
    author: string
    parentId: string | null
}

export interface ConsultationFull {
    id: string
    createTime: string
    inspectionId: string
    speciality: {
        id: string
        createTime: string
        name: string
    }
    comments: Comment[]
}

export const consultationsApi = createApi({
    reducerPath: "consultationsApi",
    baseQuery,
    tagTypes: ["Consultations", "Consultation"],

    endpoints: builder => ({
        getConsultations: builder.query<
            ConsultationsResponse,
            {
                page: number
                size: number
                grouped?: boolean
                icdRoots?: string[]
            }
        >({
            query: params => ({
                url: "/consultation",
                params,
            }),
            providesTags: ["Consultations"],
        }),

        getInspectionChain: builder.query<ConsultationInspection[], string>({
            query: inspectionId => `/inspection/${inspectionId}/chain`,
        }),

        getConsultationById: builder.query<ConsultationFull, string>({
            query: id => `/consultation/${id}`,
            providesTags: (_r, _e, id) => [{ type: "Consultation", id }],
        }),

        addComment: builder.mutation<
            ConsultationFull,
            { consultationId: string; content: string; parentId?: string | null }
        >({
            query: ({ consultationId, ...body }) => ({
                url: `/consultation/${consultationId}/comment`,
                method: "POST",
                body,
            }),
            invalidatesTags: (_r, _e, arg) => [{ type: "Consultation", id: arg.consultationId }],
        }),

        editComment: builder.mutation<
            ConsultationFull,
            { consultationId: string; commentId: string; content: string }
        >({
            query: ({ commentId, content }) => ({
                url: `/consultation/comment/${commentId}`,
                method: "PUT",
                body: { content },
            }),
            invalidatesTags: (_r, _e, arg) => [{ type: "Consultation", id: arg.consultationId }],
        }),
    }),
})

export const {
    useGetConsultationsQuery,
    useGetInspectionChainQuery,
    useLazyGetInspectionChainQuery,
    useGetConsultationByIdQuery,
    useAddCommentMutation,
    useEditCommentMutation,
} = consultationsApi
