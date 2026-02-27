# FitBytes

A Next.js API for generating personalized meal plans and workout routines based on user preferences, fitness goals, and
dietary requirements.

## Features

### Meal Planning

- Generate personalized meal plans based on caloric requirements
- Support for custom caloric requirements and macronutrient ratios
- Dietary restrictions and food allergy considerations
- Flexible meal timing preferences (breakfast, lunch, dinner)
- Multi-day meal planning support

### Workout Generation

- Create customized workout routines for various fitness goals
- Support for multiple workout types (strength, cardio, HIIT, etc.)
- Equipment-based exercise filtering
- Muscle group targeting
- Superset exercise combinations
- Configurable sets, reps, and exercise ordering

## API Endpoints

### Generate Meal Plan

`POST /api/generate/meal`

Generates personalized meal plans based on user requirements.

### Generate Workout Plan

`POST /api/generate/workout`

Creates customized workout routines based on user preferences.

### List Endpoints

- `GET /api/list/activity-levels` - Available activity levels
- `GET /api/list/all` - All available options
- `GET /api/list/calorie-calculation-types` - Calorie calculation methods
- `GET /api/list/fitness-goals` - Supported fitness goals
- `GET /api/list/food-allergies` - Food allergy types
- `GET /api/list/meal-time-preferences` - Meal timing options
- `GET /api/list/muscle-groups` - Target muscle groups
- `GET /api/list/nutritional-goals` - Nutritional objectives
- `GET /api/list/order-exercises-by` - Exercise ordering options
- `GET /api/list/required-equipment` - Equipment options
- `GET /api/list/workout-types` - Available workout types

## Tech Stack

- **Framework**: Next.js 15.2.3
- **Runtime**: Node.js
- **Language**: TypeScript
- **Validation**: Zod
- **Authentication**: Auth0 integration
- **HTTP Client**: Axios

## Installation

```bash
npm install
```

## Development

```bash
npm run dev
```

## Build

```bash
npm run build
npm start
```

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier
- `npm run clean` - Clean cache and format code

## Environment Variables

Create a `.env` file with the following variables:

```env
NEXT_PUBLIC_VALIDATE_USER=true
NEXT_PUBLIC_VALIDATE_MEAL=true
NEXT_PUBLIC_DEDUCT_USER_TOKENS=true
NEXT_PUBLIC_MEAL_TOKEN_COST=10
NEXT_PUBLIC_PREFERRED_MEAL_PERCENTAGE=0.4
```

## Project Structure

```
src/
├── auth0/           # Auth0 authentication
│   └── auth0.ts     # Auth0 configuration
├── data/            # Static data
│   ├── meal/        # Meal-related data
│   │   ├── example_requests/
│   │   └── foods.json
│   └── workout/     # Workout-related data
│       ├── example_requests/
│       ├── aerobic_exercises.json
│       ├── bodyweight_exercises.json
│       ├── bootcamp_exercises.json
│       ├── cardio_exercises.json
│       ├── crossfit_exercises.json
│       ├── functional_exercises.json
│       ├── hiit_exercises.json
│       ├── strength_exercises.json
│       ├── suspension_exercises.json
│       └── workout_type_equipment.json
├── interfaces/      # TypeScript interfaces
│   ├── AllResponse.ts
│   ├── CaloricRequirementRequest.ts
│   ├── CustomCaloricRequirements.ts
│   ├── CustomMacronutrientRatios.ts
│   ├── MealPlanRequest.ts
│   ├── MealPlanResponse.ts
│   ├── WorkoutPlanRequest.ts
│   └── WorkoutPlanResponse.ts
├── types/           # Type definitions
│   ├── ActivityLevelType.ts
│   ├── CalorieCalculationType.ts
│   ├── FitnessGoalType.ts
│   ├── FoodAllergyType.ts
│   ├── MealTimePreferenceType.ts
│   ├── MealType.ts
│   ├── MuscleGroupType.ts
│   ├── NutritionalGoalType.ts
│   ├── OrderExercisesByType.ts
│   └── WorkoutType.ts
├── utils/           # Utility functions
│   ├── calories.ts  # Calorie calculations
│   ├── enum.ts      # Enum utilities
│   ├── equipment.ts # Equipment utilities
│   ├── exercise.ts  # Exercise utilities
│   ├── food.ts      # Food utilities
│   ├── response.ts  # Response utilities
│   └── validate.ts  # Validation utilities
├── meal.ts          # Meal planning logic
├── middleware.ts    # Next.js middleware
└── workout.ts       # Workout generation logic

pages/api/
├── generate/        # Generation endpoints
│   ├── meal.ts
│   └── workout.ts
└── list/           # List endpoints
    ├── activity-levels.ts
    ├── all.ts
    ├── calorie-calculation-types.ts
    ├── fitness-goals.ts
    ├── food-allergies.ts
    ├── meal-time-preferences.ts
    ├── muscle-groups.ts
    ├── nutritional-goals.ts
    ├── order-exercises-by.ts
    ├── required-equipment.ts
    └── workout-types.ts
```

## Author

Christiaan Venter
