export interface IHorarioShow {
    day: number
    hour: number  
    teacher: string
    subject: string
    /** Grupo de la clase, por ejemplo 1°A */
    group?: string
}
