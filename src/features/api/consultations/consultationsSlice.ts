import { createSlice, type PayloadAction } from "@reduxjs/toolkit"

import type { ConsultationInspection } from "./consultationsApi"

interface ConsultationsState {
    expanded: Record<string, boolean>
    chains: Record<string, ConsultationInspection[]>
}

const initialState: ConsultationsState = {
    expanded: {},
    chains: {},
}

const consultationsSlice = createSlice({
    name: "consultations",
    initialState,
    reducers: {
        toggleExpanded: (state, action: PayloadAction<string>) => {
            const id = action.payload
            state.expanded[id] = !state.expanded[id]
        },
        resetExpanded: state => {
            state.expanded = {}
        },
        setChain: (
            state,
            action: PayloadAction<{ rootId: string; chain: ConsultationInspection[] }>
        ) => {
            const { rootId, chain } = action.payload
            state.chains[rootId] = chain
        },
        resetChains: state => {
            state.chains = {}
        },
    },
})

export const { toggleExpanded, resetExpanded, setChain, resetChains } = consultationsSlice.actions
export default consultationsSlice.reducer
