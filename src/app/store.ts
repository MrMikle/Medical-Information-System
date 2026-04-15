import { configureStore } from "@reduxjs/toolkit"

import { authApi } from "../features/api/auth/authApi"
import { consultationsApi } from "../features/api/consultations/consultationsApi"
import consultationsReducer from "../features/api/consultations/consultationsSlice"
import { inspectionsApi } from "../features/api/inspections/inspectionsApi"
import inspectionsReducer from "../features/api/inspections/inspectionsSlice"
import { patientsApi } from "../features/api/patients/patientsApi"
import { reportsApi } from "../features/api/reports/reportsApi"

export const store = configureStore({
    reducer: {
        [authApi.reducerPath]: authApi.reducer,
        [patientsApi.reducerPath]: patientsApi.reducer,
        [inspectionsApi.reducerPath]: inspectionsApi.reducer,
        inspections: inspectionsReducer,
        consultations: consultationsReducer,
        [consultationsApi.reducerPath]: consultationsApi.reducer,
        [reportsApi.reducerPath]: reportsApi.reducer,
    },
    middleware: getDefaultMiddleware =>
        getDefaultMiddleware().concat(
            authApi.middleware,
            patientsApi.middleware,
            reportsApi.middleware,
            consultationsApi.middleware,
            inspectionsApi.middleware
        ),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
