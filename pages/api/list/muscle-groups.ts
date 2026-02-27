import { NextApiRequest, NextApiResponse } from "next";
import { MuscleGroupType } from "@/types/MuscleGroupType";

/**
 * API endpoint for listing all muscle groups
 *
 * @param req - Next.js API request object
 * @param res - Next.js API response object
 * @returns List of muscle groups
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<{
    message: string;
    details?: string;
    muscle_groups?: MuscleGroupType[];
  }>,
) {
  if (req.method !== "GET") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  const muscleGroups = Object.values(MuscleGroupType);
  return res.status(200).json({
    message: "Success",
    muscle_groups: muscleGroups,
  });
}
