import axios from "axios"

export interface Icd {
    code: string
    name: string
    id: string
    createTime: string
}

export const fetchIcd = async (): Promise<Icd[]> => {
    try {
        const response = await axios.get<Icd[]>(
            "https://mis-api.kreosoft.space/api/dictionary/icd10/roots"
        )

        return response.data
    } catch (e) {
        console.error("Error fetching ICD:", e)
        return []
    }
}
