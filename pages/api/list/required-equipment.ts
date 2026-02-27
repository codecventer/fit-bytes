import { NextApiRequest, NextApiResponse } from "next";
import { WorkoutType } from "@/types/WorkoutType";
import { getEquipmentByWorkoutTypes } from "@/utils/equipment";

/**
 * API endpoint for listing required equipment for given workout types
 *
 * @param req - Next.js API request object
 * @param res - Next.js API response object
 * @returns List of required equipment
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<{
    message: string;
    details?: string;
    required_equipment?: any;
  }>,
) {
  if (req.method !== "GET") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  const { workout_types } = req.query;

  if (!workout_types) {
    return res.status(400).json({
      message: "Error",
      details: "Workout Types parameter is required",
    });
  }

  const workoutTypesArray: WorkoutType[] = Array.isArray(workout_types)
    ? workout_types.map(
        (type) => type.replace(/\s+/g, "_").toLowerCase() as WorkoutType,
      )
    : workout_types
        .split(",")
        .map((type) => type.replace(/\s+/g, "_").toLowerCase() as WorkoutType);

  const equipmentData = getEquipmentByWorkoutTypes(workoutTypesArray);

  return res.status(200).json({
    message: "Success",
    required_equipment: equipmentData,
  });
}
