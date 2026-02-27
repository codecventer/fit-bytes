import { WorkoutType } from "./types/WorkoutType";
import { FitnessGoalType } from "./types/FitnessGoalType";
import { MuscleGroupType } from "./types/MuscleGroupType";
import { getExercisesByWorkoutTypes } from "./utils/exercise";
import { WorkoutResponse } from "./interfaces/WorkoutPlanResponse";
import { OrderExercisesByType } from "./types/OrderExercisesByType";
import { WorkoutPlanRequest } from "./interfaces/WorkoutPlanRequest";
import { WorkoutPlanResponse } from "./interfaces/WorkoutPlanResponse";

/**
 * Creates workout plan by calling generateWorkout multiple times
 * based on number_of_workouts field requested
 *
 * @param {WorkoutPlanRequest} workoutPlanRequest - Workout configuration containing user preferences
 * @returns {WorkoutPlanResponse} Workout plan containing array of detailed exercises
 */
export function createWorkoutPlan(
  workoutPlanRequest: WorkoutPlanRequest,
): WorkoutPlanResponse {
  const numberOfWorkouts = workoutPlanRequest.number_of_workouts || 1;
  const workouts = [];

  for (let i = 0; i < numberOfWorkouts; i++) {
    try {
      const workoutResult = generateWorkout(workoutPlanRequest);
      workouts.push(workoutResult);
    } catch (error) {
      throw new Error(
        `Failed to generate workout ${i + 1} of ${numberOfWorkouts}: ${error instanceof Error ? error.message : "Unknown error"}`,
      );
    }
  }

  return {
    workouts: workouts,
  };
}

/**
 * Generates personalized workout plan based on user preferences and requirements
 *
 * @param {WorkoutPlanRequest} workoutPlanRequest - Workout configuration containing user preferences
 * @param {string} workoutPlanRequest.user_email - User's email address
 * @param {string} workoutPlanRequest.user_password - User's password
 * @param {WorkoutType} workoutPlanRequest.workout_type - Type of workout to generate
 * @param {string[]} workoutPlanRequest.equipment_available - List of available equipment
 * @param {MuscleGroupType[]} workoutPlanRequest.muscle_groups - Target muscle groups for workout
 * @param {FitnessGoalType} workoutPlanRequest.fitness_goal - User's fitness goal
 * @param {number} workoutPlanRequest.number_of_exercises - Total number of exercises to include
 * @param {boolean} workoutPlanRequest.include_supersets - Should include superset exercises
 * @param {OrderExercisesByType} workoutPlanRequest.order_by - Order of exercises
 *
 * @returns {WorkoutResponse} Workout plan containing array of detailed exercises
 */
function generateWorkout(
  workoutPlanRequest: WorkoutPlanRequest,
): WorkoutResponse {
  const workoutTypes = workoutPlanRequest.workout_types;
  const exercises = getExercisesByWorkoutTypes(workoutTypes);
  const includeSupersets: boolean =
    workoutPlanRequest.include_supersets ?? false;
  const numberOfExercises: number = workoutPlanRequest.number_of_exercises;
  const orderBy: OrderExercisesByType =
    workoutPlanRequest.order_by ?? OrderExercisesByType.NONE;
  const fitnessGoal: FitnessGoalType =
    workoutPlanRequest.fitness_goal ?? FitnessGoalType.NONE;
  const muscleGroups: MuscleGroupType[] = workoutPlanRequest.muscle_groups;
  const isFullBodyWorkout = muscleGroups.includes(MuscleGroupType.FULL_BODY);

  const numberOfSupersets = includeSupersets
    ? Math.floor(numberOfExercises / 3)
    : 0;

  const exercisesByMuscleGroup: Record<MuscleGroupType, any[]> = {} as Record<
    MuscleGroupType,
    any[]
  >;
  Object.values(MuscleGroupType).forEach((muscleGroup) => {
    exercisesByMuscleGroup[muscleGroup as MuscleGroupType] = [];
  });

  const equipmentAvailable: string[] =
    workoutPlanRequest.equipment_available.map((e) => e.toLowerCase());
  const exercisesFilteredByEquipment = exercises.filter((exercise: any) => {
    return exercise.equipment.some((it: string) =>
      equipmentAvailable.includes(it.toLowerCase()),
    );
  });

  const exercisesFilteredByMuscleGroup = filterExercisesByMuscleGroup(
    exercisesFilteredByEquipment,
    muscleGroups,
    isFullBodyWorkout,
  );

  populateExercisesByMuscleGroup(
    exercisesByMuscleGroup,
    exercisesFilteredByMuscleGroup,
    muscleGroups,
  );

  const regularExercises = collectRegularExercises(
    muscleGroups,
    exercisesByMuscleGroup,
  );
  const supersetExercises = includeSupersets
    ? createSupersetExercises(
        muscleGroups,
        exercisesByMuscleGroup,
        numberOfSupersets,
      )
    : [];

  const regularExercisesNeeded =
    numberOfExercises - supersetExercises.length * 2;
  const updatedRegularExercises = ensureEnoughRegularExercises(
    regularExercises,
    exercisesByMuscleGroup,
    regularExercisesNeeded,
  );

  const selectedExercises = [
    ...updatedRegularExercises.slice(0, regularExercisesNeeded),
    ...supersetExercises,
  ];

  // Fisher-Yates shuffle algorithm
  for (let i = selectedExercises.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [selectedExercises[i], selectedExercises[j]] = [
      selectedExercises[j],
      selectedExercises[i],
    ];
  }

  const orderedExercises = orderExercises(selectedExercises, orderBy);
  const formattedExercises = formatExercises(orderedExercises, fitnessGoal);

  // check if enough exercises included in workout
  const actualExerciseCount = formattedExercises.reduce((count, exercise) => {
    return count + (exercise.is_superset ? 2 : 1);
  }, 0);

  if (actualExerciseCount < numberOfExercises) {
    throw new Error(
      `Unable to generate requested number of exercises. Requested: ${numberOfExercises}, Generated: ${actualExerciseCount}. Try reducing the number of exercises or adjusting your equipment/muscle group selections.`,
    );
  }

  if (
    workoutTypes.includes(WorkoutType.AEROBIC) ||
    workoutTypes.includes(WorkoutType.BOOTCAMP) ||
    workoutTypes.includes(WorkoutType.CARDIO)
  ) {
    return {
      exercises: formattedExercises,
      laps: workoutPlanRequest.laps || 1,
    };
  }

  return {
    exercises: formattedExercises,
  };
}

/**
 * Filters exercises based on muscle groups and full body workout preference
 */
function filterExercisesByMuscleGroup(
  exercises: any[],
  muscleGroups: MuscleGroupType[],
  isFullBodyWorkout: boolean,
): any[] {
  const muscleGroupsLowercase = muscleGroups.map((mg) => mg.toLowerCase());

  return exercises.filter((exercise: any) => {
    if (isFullBodyWorkout) {
      return (
        exercise.muscle_groups.length >= 2 ||
        exercise.muscle_groups.some((it: string) =>
          muscleGroupsLowercase.includes(it.toLowerCase()),
        )
      );
    }
    return exercise.muscle_groups.some((it: string) =>
      muscleGroupsLowercase.includes(it.toLowerCase()),
    );
  });
}

/**
 * Populates exercises by muscle group
 */
function populateExercisesByMuscleGroup(
  exercisesByMuscleGroup: Record<MuscleGroupType, any[]>,
  exercisesFilteredByMuscleGroup: any[],
  muscleGroups: MuscleGroupType[],
): void {
  muscleGroups.forEach((muscleGroup) => {
    if (muscleGroup === MuscleGroupType.FULL_BODY) {
      exercisesByMuscleGroup[muscleGroup] =
        exercisesFilteredByMuscleGroup.filter(
          (exercise: any) => exercise.muscle_groups.length >= 2,
        );
    } else {
      exercisesByMuscleGroup[muscleGroup] =
        exercisesFilteredByMuscleGroup.filter((exercise: any) =>
          exercise.muscle_groups.some(
            (it: string) => it.toLowerCase() === muscleGroup.toLowerCase(),
          ),
        );
    }
  });
}

/**
 * Collects regular exercises from shuffled muscle groups
 */
function collectRegularExercises(
  muscleGroups: MuscleGroupType[],
  exercisesByMuscleGroup: Record<MuscleGroupType, any[]>,
): any[] {
  const regularExercises: any[] = [];
  const shuffledMuscleGroups = [...muscleGroups];

  // shuffle muscle groups
  for (let i = shuffledMuscleGroups.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffledMuscleGroups[i], shuffledMuscleGroups[j]] = [
      shuffledMuscleGroups[j],
      shuffledMuscleGroups[i],
    ];
  }

  shuffledMuscleGroups.forEach((muscleGroup) => {
    if (exercisesByMuscleGroup[muscleGroup].length > 0) {
      const exercises = exercisesByMuscleGroup[muscleGroup];
      // shuffle exercises within this muscle group
      for (let i = exercises.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [exercises[i], exercises[j]] = [exercises[j], exercises[i]];
      }

      const randomIndex = Math.floor(Math.random() * exercises.length);
      regularExercises.push(exercises[randomIndex]);
      exercises.splice(randomIndex, 1);
    }
  });

  return regularExercises;
}

/**
 * Creates superset exercises if enabled
 */
function createSupersetExercises(
  muscleGroups: MuscleGroupType[],
  exercisesByMuscleGroup: Record<MuscleGroupType, any[]>,
  numberOfSupersets: number,
): any[] {
  const supersetExercises: any[] = [];

  for (let i = 0; i < numberOfSupersets; i++) {
    const availableMuscleGroups = muscleGroups.filter(
      (muscleGroup) => exercisesByMuscleGroup[muscleGroup].length >= 2,
    );

    if (availableMuscleGroups.length > 0) {
      const randomMuscleGroup =
        availableMuscleGroups[
          Math.floor(Math.random() * availableMuscleGroups.length)
        ];
      const exercises = exercisesByMuscleGroup[randomMuscleGroup];

      const firstIndex = Math.floor(Math.random() * exercises.length);
      let secondIndex;
      do {
        secondIndex = Math.floor(Math.random() * exercises.length);
      } while (secondIndex === firstIndex);

      supersetExercises.push({
        ...exercises[firstIndex],
        isSuperset: true,
        supersetPartner: exercises[secondIndex],
      });

      exercises.splice(Math.max(firstIndex, secondIndex), 1);
      exercises.splice(Math.min(firstIndex, secondIndex), 1);
    }
  }

  return supersetExercises;
}

/**
 * Ensures enough regular exercises are included
 */
function ensureEnoughRegularExercises(
  regularExercises: any[],
  exercisesByMuscleGroup: Record<MuscleGroupType, any[]>,
  regularExercisesNeeded: number,
): any[] {
  const updatedRegularExercises = [...regularExercises];

  while (updatedRegularExercises.length < regularExercisesNeeded) {
    const remainingExercisesArray: any[] = [];
    Object.values(exercisesByMuscleGroup).forEach((exercises) => {
      remainingExercisesArray.push(...exercises);
    });

    if (remainingExercisesArray.length === 0) break;

    // shuffle remaining exercises
    for (let i = remainingExercisesArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [remainingExercisesArray[i], remainingExercisesArray[j]] = [
        remainingExercisesArray[j],
        remainingExercisesArray[i],
      ];
    }

    updatedRegularExercises.push(...remainingExercisesArray);
  }

  return updatedRegularExercises;
}

/**
 * Orders exercises based on user preference
 */
function orderExercises(
  exercises: any[],
  orderBy: OrderExercisesByType,
): any[] {
  if (
    orderBy === OrderExercisesByType.RANDOM ||
    orderBy === OrderExercisesByType.NONE
  ) {
    return exercises;
  }

  return [...exercises].sort((a, b) => {
    if (orderBy === OrderExercisesByType.COMPOUND) {
      if (a.isCompound && !b.isCompound) return -1;
      if (!a.isCompound && b.isCompound) return 1;
    }

    if (orderBy === OrderExercisesByType.ISOLATED) {
      if (a.canIsolate && !b.canIsolate) return -1;
      if (!a.canIsolate && b.canIsolate) return 1;
    }

    if (orderBy === OrderExercisesByType.MUSCLE_GROUP) {
      const muscleGroupA = a.muscle_groups[0];
      const muscleGroupB = b.muscle_groups[0];
      return muscleGroupA.localeCompare(muscleGroupB);
    }

    return 0;
  });
}

/**
 * Formats exercises according to WorkoutResponse interface
 */
function formatExercises(
  exercises: any[],
  fitnessGoal: FitnessGoalType,
): any[] {
  return exercises.map((exercise) => {
    let sets = 3;
    let reps = 12;
    const seconds = 30;

    if (fitnessGoal === FitnessGoalType.STRENGTH_BUILDING) {
      sets = 5;
      reps = 5;
    } else if (fitnessGoal === FitnessGoalType.MUSCLE_GAIN) {
      sets = 4;
      reps = 8;
    } else if (
      fitnessGoal === FitnessGoalType.FAT_LOSS ||
      fitnessGoal === FitnessGoalType.FUNCTIONAL_STRENGTH
    ) {
      sets = 3;
      reps = 15;
    }

    if (exercise.isSuperset) {
      return {
        name: exercise.name,
        muscle_groups: exercise.muscle_groups,
        required_equipment: exercise.equipment.join(", "),
        sets: sets,
        reps: reps,
        is_superset: true,
        superset_exercise: {
          name: exercise.supersetPartner.name,
          muscle_groups: exercise.supersetPartner.muscle_groups,
          required_equipment: exercise.supersetPartner.equipment.join(", "),
          sets: sets,
          reps: reps,
        },
      };
    }

    const formattedExercise = {
      name: exercise.name,
      type: exercise.type,
      muscle_groups: exercise.muscle_groups,
      is_compound: exercise.is_compound,
      can_isolate: exercise.can_isolate,
      required_equipment: exercise.equipment.join(", "),
      movement: exercise.movement,
    };

    if (
      exercise.type === WorkoutType.AEROBIC.toLowerCase() ||
      exercise.type === WorkoutType.BOOTCAMP.toLowerCase() ||
      exercise.type === WorkoutType.CARDIO.toLowerCase()
    ) {
      return {
        ...formattedExercise,
        seconds: seconds,
      };
    }

    return {
      ...formattedExercise,
      sets: sets,
      reps: reps,
    };
  });
}
