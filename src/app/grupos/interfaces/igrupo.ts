export interface Igrupo {
    id: number
    grade: number
    group: string
    hasSchedule: boolean
    status?: string
    startDate?: string
    hours?: number | string | null
    teachers?: number | string | null
}
