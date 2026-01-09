/**
 * Utility functions for exercises
 */

/**
 * Play success sound when answer is correct
 */
export function playSuccessSound() {
  // TODO: Replace with actual audio file (currently empty placeholder)
  // Empty files cause "416 Range Not Satisfiable" error
  // Download from: Freesound.org, Mixkit.co, or ZapSplat.com
  try {
    const audio = new Audio("/sounds/correct.mp3");
    audio.volume = 0.3;

    // Add error handlers to prevent console errors
    audio.addEventListener("error", () => {
      // Silent: file is empty or missing
    });

    audio.play().catch(() => {
      // Fallback: silent (visual effects still work)
    });
  } catch {
    // Silent fallback if audio file is missing/empty
  }
}

/**
 * Play gentle "oops" sound when answer is wrong
 */
export function playWrongSound() {
  // TODO: Replace with actual audio file (currently empty placeholder)
  try {
    const audio = new Audio("/sounds/fail.mp3");
    audio.volume = 0.2;

    // Add error handlers to prevent console errors
    audio.addEventListener("error", () => {
      // Silent: file is empty or missing
    });

    audio.play().catch(() => {
      // Fallback: silent
    });
  } catch {
    // Silent fallback if audio file is missing/empty
  }
}

/**
 * Save exercise state to localStorage
 */
export function saveExerciseState(
  exerciseType: string,
  state: {
    currentQuestionIndex: number;
    score: number;
    questions: unknown[];
  }
) {
  try {
    localStorage.setItem(
      `exercise-${exerciseType}-state`,
      JSON.stringify(state)
    );
  } catch (error) {
    console.error("Failed to save exercise state:", error);
  }
}

/**
 * Load exercise state from localStorage
 */
export function loadExerciseState(exerciseType: string): {
  currentQuestionIndex: number;
  score: number;
  questions: unknown[];
} | null {
  try {
    const saved = localStorage.getItem(`exercise-${exerciseType}-state`);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (error) {
    console.error("Failed to load exercise state:", error);
  }
  return null;
}

/**
 * Clear exercise state from localStorage
 */
export function clearExerciseState(exerciseType: string) {
  try {
    localStorage.removeItem(`exercise-${exerciseType}-state`);
  } catch (error) {
    console.error("Failed to clear exercise state:", error);
  }
}

/**
 * Clear all exercise states
 */
export function clearAllExerciseStates() {
  const exerciseTypes = [
    "choose-meaning",
    "listen-choose-image",
    "look-choose-word",
    "listen-repeat",
  ];

  exerciseTypes.forEach((type) => clearExerciseState(type));
}
