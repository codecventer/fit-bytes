import { NextApiRequest, NextApiResponse } from "next";
import { ActivityLevelType } from "@/types/ActivityLevelType";

/**
 * API endpoint for listing all activity levels
 *
 * @param req - Next.js API request object
 * @param res - Next.js API response object
 * @returns List of activity levels
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<{
    message: string;
    details?: string;
    activity_levels?: ActivityLevelType[];
  }>,
) {
  if (req.method !== "GET") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  const activityLevels = Object.values(ActivityLevelType);
  return res.status(200).json({
    message: "Success",
    activity_levels: activityLevels,
  });
}
