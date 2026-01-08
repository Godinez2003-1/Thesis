import {object, string, array, type infer as zInfer} from "zod"

export const CreateStationSchema = object({
    stationName: string().trim().min(3).max(100),
    assignments: array(
        object({
            position: string().min(1, "Position is required"),
            sideDuty: string().min(1, "Side duty is required"),
        })
    ).min(1, "At least one position is required"),
})

export const EditStationSchema = object({
    stationName: string().trim().max(100).optional(),
    assignments: array(
        object({
            assignmentId: string().optional(),
            position: string().min(1, "Position is required"),
            sideDuty: string().min(1, "Side duty is required"),
        })
    ).optional(),
})

export type CreateStationInfer = zInfer<typeof CreateStationSchema>
export type EditStationInfer = zInfer<typeof EditStationSchema>
