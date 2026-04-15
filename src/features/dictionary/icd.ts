import axios from "axios"

export interface IcdRecord {
    id: string
    createTime: string
    code: string
    name: string
}

export interface IcdResponse {
    records: IcdRecord[]
    pagination: {
        size: number
        count: number
        current: number
    }
}

export const fetchIcd10 = async (search = ""): Promise<IcdRecord[]> => {
    try {
        const response = await axios.get<IcdResponse>(
            "https://mis-api.kreosoft.space/api/dictionary/icd10",
            {
                params: {
                    request: search,
                    page: 1,
                    size: 50,
                },
            }
        )

        return response.data.records
    } catch (e) {
        console.error("Error fetching ICD10:", e)
        return []
    }
}
