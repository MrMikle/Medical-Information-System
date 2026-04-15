import axios from "axios"

export interface Speciality {
    id: string
    createTime: string
    name: string
}

export interface SpecialityResponse {
    specialties: Speciality[]
    pagination: {
        size: number
        count: number
        current: number
    }
}

export const fetchSpecialties = async (): Promise<Speciality[]> => {
    try {
        const response = await axios.get(
            "https://mis-api.kreosoft.space/api/dictionary/speciality",
            {
                params: {
                    page: 1,
                    size: 100,
                },
            }
        )

        return response.data.specialties
    } catch (e) {
        console.error(e)
        return []
    }
}
