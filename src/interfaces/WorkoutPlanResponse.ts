/**
 * Represents collection of workouts in response
 */
export interface WorkoutPlanResponse {
  workouts: WorkoutResponse[];
}

/**
 * Represents single workout containing list of exercises
 */
export interface WorkoutResponse {
  exercises: Exercise[];
  laps?: number;
}

/**
 * Represents single exercise in workout
 */
interface Exercise {
  name: string;
  muscle_groups: string[];
  required_equipment: string;
  sets?: number;
  reps?: number;
  seconds?: number;
  is_superset?: boolean;
  superset_exercise?: {
    name: string;
    muscle_groups: string[];
    required_equipment: string;
    sets: number;
    reps: number;
  };
}
