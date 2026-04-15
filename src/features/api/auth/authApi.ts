import { createApi } from "@reduxjs/toolkit/query/react"

import { baseQuery } from "../baseQuery"

export interface LoginDto {
    email: string
    password: string
}

export interface RegisterDto {
    name: string
    password: string
    email: string
    birthday: string
    gender: string
    phone: string
    speciality: string
}

export interface UpdateProfileDto {
    email: string
    name: string
    birthday: string
    gender: string
    phone: string
}

export const authApi = createApi({
    reducerPath: "authApi",
    baseQuery,
    tagTypes: ["Profile"],

    endpoints: builder => ({
        login: builder.mutation<any, LoginDto>({
            query: (data: LoginDto) => ({
                url: "/doctor/login",
                method: "POST",
                body: data,
            }),

            async onQueryStarted(_, { queryFulfilled, dispatch }) {
                const res = await queryFulfilled

                localStorage.setItem("token", res.data.token)
                window.dispatchEvent(new Event("token-changed"))
                dispatch(authApi.util.invalidateTags(["Profile"]))
                dispatch(authApi.endpoints.profile.initiate())
            },
        }),

        register: builder.mutation<any, RegisterDto>({
            query: (data: RegisterDto) => ({
                url: "/doctor/register",
                method: "POST",
                body: data,
            }),
        }),

        profile: builder.query<any, void>({
            query: () => "/doctor/profile",
            providesTags: ["Profile"],

            async onQueryStarted(_, { queryFulfilled }) {
                try {
                    const { data } = await queryFulfilled

                    localStorage.setItem("userId", data.id)
                } catch (err) {
                    console.error("Failed to load profile:", err)
                }
            },
        }),

        logout: builder.mutation<void, void>({
            query: () => ({
                url: "/doctor/logout",
                method: "POST",
            }),

            async onQueryStarted(_, { dispatch, queryFulfilled }) {
                try {
                    await queryFulfilled
                } catch (err) {
                    console.error("Logout API error (ignored):", err)
                } finally {
                    localStorage.clear()
                    dispatch(authApi.util.resetApiState())
                }
            },
        }),

        updateProfile: builder.mutation<any, UpdateProfileDto>({
            query: (data: UpdateProfileDto) => ({
                url: "/doctor/profile",
                method: "PUT",
                body: data,
            }),
            invalidatesTags: ["Profile"],
        }),
    }),
})

export const {
    useLoginMutation,
    useRegisterMutation,
    useProfileQuery,
    useLogoutMutation,
    useUpdateProfileMutation,
} = authApi
