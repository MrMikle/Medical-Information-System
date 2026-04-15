import { createSlice, type PayloadAction } from "@reduxjs/toolkit"

import type { Inspection } from "./inspectionsApi"

interface InspectionsState {
    expanded: Record<string, boolean>
    chains: Record<string, Inspection[]>
}

const initialState: InspectionsState = {
    expanded: {},
    chains: {},
}

const inspectionsSlice = createSlice({
    name: "inspections",
    initialState,
    reducers: {
        toggleExpanded: (state, action: PayloadAction<string>) => {
            const id = action.payload
            state.expanded[id] = !state.expanded[id]
        },
        resetExpanded: state => {
            state.expanded = {}
        },
        setChain: (state, action: PayloadAction<{ rootId: string; chain: Inspection[] }>) => {
            const { rootId, chain } = action.payload
            state.chains[rootId] = chain
        },
        resetChains: state => {
            state.chains = {}
        },
    },
})

export const { toggleExpanded, resetExpanded, setChain, resetChains } = inspectionsSlice.actions
export default inspectionsSlice.reducer
