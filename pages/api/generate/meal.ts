import { z } from "zod";
import { NextApiRequest, NextApiResponse } from "next";
import { createMealPlans } from "@/meal";
import { updateUserTokens } from "@/auth0/auth0";
import ResponseHandler from "../../../src/utils/response";
import { MealPlanRequest } from "@/interfaces/MealPlanRequest";
import { MealPlanResponse } from "@/interfaces/MealPlanResponse";
import { validateUser, validateMealRequest } from "@/utils/validate";
import "dotenv/config";

const userSchema = z.object({
  user_email: z.string().email(),
  user_password: z.string().min(1),
  meals_per_day: z.number().int().positive(),
  meals_for_days: z.number().int().positive(),
  activity_level: z.string(),
  nutritional_goal: z.string(),
  dietary_restrictions: z.array(z.string()),
  meal_time_preference: z.string(),
});

const tokenCost = Number(process.env.NEXT_PUBLIC_MEAL_TOKEN_COST);

type ApiResponse = {
  message: string;
  details?: string;
  data?: MealPlanResponse;
};

/**
 * API endpoint for generating meal
 *
 * @param req - Next.js API request object
 * @param res - Next.js API response object
 * @returns Generated meal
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
      .json({ message: schemaValidation.error.format().toString() });
  }

  const {
    user_email: email,
    user_password: password,
    meals_for_days: mealsForDays,
    meals_per_day: mealsPerDay,
  } = req.body as MealPlanRequest;

  if (process.env.NEXT_PUBLIC_VALIDATE_USER === "true") {
    const validationResult = await validateUser(email, password, tokenCost);
    if (!validationResult.isValid) {
      return res.status(validationResult.statusCode).json({
        message: validationResult.message || "User validation failed",
        details: validationResult.details || "No details provided",
      });
    }
  }

  if (process.env.NEXT_PUBLIC_VALIDATE_MEAL === "true") {
    const mealPlanValidationResponse = validateMealRequest(req.body);
    if (!mealPlanValidationResponse.isValid) {
      return res.status(mealPlanValidationResponse.statusCode).json({
        message:
          mealPlanValidationResponse.message ?? "Meal plan validation failed",
        details: mealPlanValidationResponse.details,
      });
    }
  }

  try {
    const mealPlans = createMealPlans(req.body);
    if (process.env.NEXT_PUBLIC_DEDUCT_USER_TOKENS === "true") {
      const requestCost = mealsForDays * mealsPerDay * tokenCost;
      const tokenUpdateResult = await updateUserTokens(email, requestCost, "-");
      if (tokenUpdateResult.statusCode != 200) {
        return res.status(500).json({
          message: "Failed to deduct user tokens after meal plan creation",
          details: tokenUpdateResult.error,
        });
      }
    }

    return res.status(201).json({
      message: "Meal plan created",
      data: mealPlans,
    });
  } catch (error) {
    return ResponseHandler.error(500, "Failed to create meal plan", error);
  }
}
