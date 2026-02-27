import { NextApiRequest, NextApiResponse } from "next";
import { OrderExercisesByType } from "@/types/OrderExercisesByType";

/**
 * API endpoint for listing all order types
 *
 * @param req - Next.js API request object
 * @param res - Next.js API response object
 * @returns List of order types
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<{
    message: string;
    details?: string;
    order_exercises_by_types?: OrderExercisesByType[];
  }>,
) {
  if (req.method !== "GET") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  const workoutTypes = Object.values(OrderExercisesByType);
  return res.status(200).json({
    message: "Success",
    order_exercises_by_types: workoutTypes,
  });
}
