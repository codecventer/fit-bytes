import { getUserByEmail, loginUser } from "@/auth0/auth0";
import { MealPlanRequest } from "@/interfaces/MealPlanRequest";
import { WorkoutPlanRequest } from "@/interfaces/WorkoutPlanRequest";

type ValidationResponse = {
  isValid: boolean;
  statusCode: number;
  message?: string;
  details?: string;
};

/**
 * Validates user's credentials and account status
 *
 * @param email - User's email address
 * @param password - User's password
 * @param tokenCost - Cost of operation in tokens
 * @returns Object containing validation status and user data if successful
 */
export async function validateUser(
  email: string,
  password: string,
  tokenCost: number,
): Promise<ValidationResponse & { userData?: any }> {
  const userResponse: any = await getUserByEmail(email);
  if (userResponse.statusCode !== 200) {
    return {
      isValid: false,
      statusCode: userResponse.statusCode,
      message: userResponse.message,
      details: userResponse.details,
    };
  }

  const loginResponse: any = await loginUser(email, password);
  if (loginResponse.statusCode !== 200) {
    return {
      isValid: false,
      statusCode: loginResponse.statusCode,
      message: loginResponse.message,
      details: loginResponse.details,
    };
  }

  if (!userResponse.data[0].email_verified) {
    return {
      isValid: false,
      statusCode: 500,
      message: "Email not verified",
      details: userResponse.data[0].email,
    };
  }

  if (userResponse.data[0].user_metadata.is_active !== true) {
    return {
      isValid: false,
      statusCode: 500,
      message: "User not active",
      details: userResponse.data[0].email,
    };
  }

  if (!tokenCost || userResponse.data[0].user_metadata.tokens < tokenCost) {
    return {
      isValid: false,
      statusCode: 500,
      message: "Insufficient tokens",
      details: userResponse.data[0].user_metadata.tokens,
    };
  }

  return {
    isValid: true,
    statusCode: 200,
    userData: userResponse.data[0],
  };
}

/**
 * Validates workout request to ensure it meets required criteria
 *
 * @param workoutRequest - Workout request to validate
 * @returns Object containing validation status and error details if invalid
 */
export function validateWorkoutRequest(
  workoutRequest: WorkoutPlanRequest,
): ValidationResponse {
  const {
    user_email: userEmail,
    user_password: userPassword,
    workout_types: workoutTypes,
    equipment_available: equipmentAvailable,
    muscle_groups: muscleGroups,
    number_of_exercises: numberOfExercises,
    number_of_workouts: numberOfWorkouts,
    include_supersets: includeSupersets,
    fitness_goal: fitnessGoal,
    order_by: orderBy,
  } = workoutRequest;

  if (!userEmail || !userPassword) {
    return {
      isValid: false,
      statusCode: 400,
      message: "Invalid request",
      details: "User email and password are required",
    };
  }

  if (!workoutTypes || workoutTypes.length === 0) {
    return {
      isValid: false,
      statusCode: 400,
      message: "Invalid request",
      details: "At least one workout type is required",
    };
  }

  if (!equipmentAvailable || equipmentAvailable.length === 0) {
    return {
      isValid: false,
      statusCode: 400,
      message: "Invalid request",
      details: "At least one piece of equipment must be available",
    };
  }

  if (!muscleGroups || muscleGroups.length === 0) {
    return {
      isValid: false,
      statusCode: 400,
      message: "Invalid request",
      details: "At least one muscle group must be specified",
    };
  }

  if (!numberOfExercises || numberOfExercises <= 0) {
    return {
      isValid: false,
      statusCode: 400,
      message: "Invalid request",
      details: "Number of exercises must be greater than 0",
    };
  }

  if (!numberOfWorkouts || numberOfWorkouts <= 0) {
    return {
      isValid: false,
      statusCode: 400,
      message: "Invalid request",
      details: "Number of workouts must be greater than 0",
    };
  }

  if (includeSupersets === undefined) {
    return {
      isValid: false,
      statusCode: 400,
      message: "Invalid request",
      details: "Include supersets flag must be specified",
    };
  }

  if (!fitnessGoal) {
    return {
      isValid: false,
      statusCode: 400,
      message: "Invalid request",
      details: "Fitness goal must be specified",
    };
  }

  if (!orderBy) {
    return {
      isValid: false,
      statusCode: 400,
      message: "Invalid request",
      details: "Order by preference must be specified",
    };
  }

  if (
    muscleGroups.length > numberOfExercises ||
    workoutTypes.length > numberOfExercises
  ) {
    return {
      isValid: false,
      statusCode: 400,
      message: "Invalid request",
      details:
        "Number of exercises must be greater than or equal to number of muscle groups and/or workout types",
    };
  }

  return {
    isValid: true,
    statusCode: 200,
  };
}

/**
 * Validates meal plan request to ensure it meets required criteria
 *
 * @param mealPlanRequest - Meal plan request to validate
 * @returns Object containing validation status and error details if invalid
 */
export function validateMealRequest(
  mealPlanRequest: MealPlanRequest,
): ValidationResponse {
  const {
    user_email,
    user_password,
    meals_per_day,
    meals_for_days,
    activity_level,
    nutritional_goal,
    dietary_restrictions,
    meal_time_preference,
    caloric_requirement_request,
    custom_caloric_requirements,
    custom_macronutrient_ratios,
  } = mealPlanRequest;

  if (!user_email || !user_password) {
    return {
      isValid: false,
      statusCode: 400,
      message: "Invalid request",
      details: "User email and password are required",
    };
  }

  if (!meals_per_day || meals_per_day <= 0) {
    return {
      isValid: false,
      statusCode: 400,
      message: "Invalid request",
      details: "Meals per day must be greater than 0",
    };
  }

  if (!meals_for_days || meals_for_days <= 0) {
    return {
      isValid: false,
      statusCode: 400,
      message: "Invalid request",
      details: "Meals for days must be greater than 0",
    };
  }

  if (!activity_level) {
    return {
      isValid: false,
      statusCode: 400,
      message: "Invalid request",
      details: "Activity level must be specified",
    };
  }

  if (!nutritional_goal) {
    return {
      isValid: false,
      statusCode: 400,
      message: "Invalid request",
      details: "Nutrition goal must be specified",
    };
  }

  if (!dietary_restrictions || !Array.isArray(dietary_restrictions)) {
    return {
      isValid: false,
      statusCode: 400,
      message: "Invalid request",
      details: "Dietary restrictions must be an array",
    };
  }

  if (!meal_time_preference) {
    return {
      isValid: false,
      statusCode: 400,
      message: "Invalid request",
      details: "Meal time preference must be specified",
    };
  }

  if (
    !caloric_requirement_request &&
    !custom_caloric_requirements &&
    !custom_macronutrient_ratios
  ) {
    return {
      isValid: false,
      statusCode: 400,
      message: "Invalid request",
      details:
        "At least one of caloric_requirement_request, custom_caloric_requirements, or custom_macronutrient_ratios must be provided",
    };
  }

  return {
    isValid: true,
    statusCode: 200,
  };
}
