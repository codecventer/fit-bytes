import { z } from "zod";
import { NextApiRequest, NextApiResponse } from "next";
import { createWorkoutPlan } from "@/workout";
import { updateUserTokens } from "@/auth0/auth0";
import { WorkoutPlanRequest } from "@/interfaces/WorkoutPlanRequest";
import { WorkoutPlanResponse } from "@/interfaces/WorkoutPlanResponse";
import { validateUser, validateWorkoutRequest } from "@/utils/validate";
import "dotenv/config";

const userSchema = z.object({
  user_email: z.string().email(),
  user_password: z.string().min(1),
  workout_types: z.array(z.string()),
  equipment_available: z.array(z.string()),
  muscle_groups: z.array(z.string()),
  number_of_exercises: z.number().int().positive(),
  number_of_workouts: z.number().int().positive(),
  include_supersets: z.boolean(),
  fitness_goal: z.string(),
  order_by: z.string(),
  laps: z.number().int().optional(),
});

const tokenCost = Number(process.env.NEXT_PUBLIC_WORKOUT_TOKEN_COST);

type ApiResponse = {
  message: string;
  details?: string;
  data?: WorkoutPlanResponse;
};

/**
 * API endpoint for generating workout
 *
 * @param req - Next.js API request object
 * @param res - Next.js API response object
 * @returns Generated workout
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse>,
) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method Not Allowed" });
  }

  if (typeof req.body === "string") {
    req.body = JSON.parse(req.body);
  }

  const schemaValidation = userSchema.safeParse(req.body);
  if (!schemaValidation.success) {
    return res
      .status(400)
      .json({ message: JSON.stringify(schemaValidation.error.format()) });
  }

  const {
    user_email: email,
    user_password: password,
    number_of_exercises: numberOfExercises,
    number_of_workouts: numberOfWorkouts,
  } = req.body as WorkoutPlanRequest;

  if (process.env.NEXT_PUBLIC_VALIDATE_USER === "true") {
    const validationResult = await validateUser(email, password, tokenCost);
    if (!validationResult.isValid) {
      return res.status(validationResult.statusCode).json({
        message: validationResult.message ?? "User validation failed",
        details: validationResult.details,
      });
    }
  }

  if (process.env.NEXT_PUBLIC_VALIDATE_WORKOUT === "true") {
    const workoutValidationResult = validateWorkoutRequest(req.body);
    if (!workoutValidationResult.isValid) {
      return res.status(workoutValidationResult.statusCode).json({
        message:
          workoutValidationResult.message ??
          "Workout validation error occurred",
        details: workoutValidationResult.details,
      });
    }
  }

  try {
    const workout = createWorkoutPlan(req.body);
    if (process.env.NEXT_PUBLIC_DEDUCT_USER_TOKENS === "true") {
      const requestCost = numberOfWorkouts * numberOfExercises * tokenCost;
      const tokenUpdateResult = await updateUserTokens(email, requestCost, "-");
      if (tokenUpdateResult.statusCode != 200) {
        return res.status(500).json({
          message: "Failed to deduct user tokens after workout creation",
          details: tokenUpdateResult.error,
        });
      }
    }

    return res.status(200).json({
      message: "Workout created",
      data: workout,
    });
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    const isExerciseCountError = errorMessage.includes(
      "Unable to generate requested number of exercises",
    );

    if (isExerciseCountError) {
      return res.status(400).json({
        message:
          "Unable to generate the requested number of exercises for your workout",
        details: errorMessage,
      });
    }

    return res.status(500).json({
      message: "Failed to create workout",
      details: errorMessage,
    });
  }
}
