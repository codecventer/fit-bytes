import { NextApiRequest, NextApiResponse } from "next";
import { WorkoutType } from "@/types/WorkoutType";

/**
 * API endpoint for listing all workout types
 *
 * @param req - Next.js API request object
 * @param res - Next.js API response object
 * @returns List of workout types
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<{
    message: string;
    details?: string;
    workout_types?: WorkoutType[];
  }>,
) {
  if (req.method !== "GET") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  const workoutTypes = Object.values(WorkoutType);
  return res.status(200).json({
    message: "Success",
    workout_types: workoutTypes,
  });
}
