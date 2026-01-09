import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { apiClient } from "@/lib/api";
import { ExistingWord } from "./types";
import { CreateWordDto, UpdateWordDto } from "@/lib/api/types";

export function useEditVocabulary(setId: string) {
  const router = useRouter();

  // Loading & Error States
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Lesson Info States
  const [title, setTitle] = useState("");
  const [icon, setIcon] = useState("📚");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Custom");
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [originalValues, setOriginalValues] = useState({
    title: "",
    icon: "",
    description: "",
    category: "",
  });

  // Words States
  const [existingWords, setExistingWords] = useState<ExistingWord[]>([]);
  const [isLoadingWords, setIsLoadingWords] = useState(false);

  // Track changes
  useEffect(() => {
    const changed =
      title !== originalValues.title ||
      icon !== originalValues.icon ||
      description !== originalValues.description ||
      category !== originalValues.category;
    setHasUnsavedChanges(changed);
  }, [title, icon, description, category, originalValues]);

  // Load vocabulary set info
  useEffect(() => {
    const loadVocabularySet = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const set = await apiClient.getSetById(parseInt(setId));

        if (set.isSystem) {
          setError("System lessons cannot be edited");
          return;
        }

        const values = {
          title: set.title,
          icon: set.icon,
          description: set.description || "",
          category: set.category || "Custom",
        };

        setTitle(values.title);
        setIcon(values.icon);
        setDescription(values.description);
        setCategory(values.category);
        setOriginalValues(values);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load vocabulary set"
        );
      } finally {
        setIsLoading(false);
      }
    };

    if (setId) {
      loadVocabularySet();
    }
  }, [setId]);

  // Load words
  const loadWords = async () => {
    try {
      setIsLoadingWords(true);
      setError(null);

      const setWithWords = await apiClient.getSetWithWords(parseInt(setId));
      setExistingWords((setWithWords.words || []) as ExistingWord[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load words");
    } finally {
      setIsLoadingWords(false);
    }
  };

  // Save Lesson Info
  const handleSave = async () => {
    if (!title.trim()) {
      setError("Please enter a lesson title");
      return;
    }

    try {
      setIsSaving(true);
      setError(null);
      setSuccessMessage(null);

      await apiClient.updateSet(parseInt(setId), {
        title: title.trim(),
        icon,
        description: description.trim() || undefined,
        category,
      });

      const newValues = {
        title: title.trim(),
        icon,
        description: description.trim(),
        category,
      };
      setOriginalValues(newValues);
      setHasUnsavedChanges(false);

      setSuccessMessage("Lesson updated successfully!");

      // Redirect after 1.5 seconds
      setTimeout(() => {
        router.push("/parent/library");
      }, 1500);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update vocabulary set"
      );
    } finally {
      setIsSaving(false);
    }
  };

  // Delete Lesson
  const handleDelete = async () => {
    try {
      setError(null);

      await apiClient.deleteSet(parseInt(setId));

      setSuccessMessage("Lesson deleted successfully!");

      // Redirect after 1 second
      setTimeout(() => {
        router.push("/parent/library");
      }, 1000);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete vocabulary set"
      );
    }
  };

  // Add Word
  const handleAddWord = async (wordData: CreateWordDto) => {
    try {
      setError(null);

      const newWord = await apiClient.createWord(wordData);
      setExistingWords([newWord as ExistingWord, ...existingWords]);

      setSuccessMessage("Word added successfully!");
      setTimeout(() => setSuccessMessage(null), 3000);

      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add word");
      return false;
    }
  };

  // Update Word
  const handleUpdateWord = async (wordId: number, wordData: UpdateWordDto) => {
    try {
      setError(null);

      const updatedWord = await apiClient.updateWord(wordId, wordData);

      setExistingWords((prevWords) =>
        prevWords.map((w) =>
          w.id === updatedWord.id ? (updatedWord as ExistingWord) : w
        )
      );

      setSuccessMessage("Word updated successfully!");
      setTimeout(() => setSuccessMessage(null), 3000);

      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update word");
      return false;
    }
  };

  // Delete Word
  const handleDeleteWord = async (wordId: number) => {
    try {
      setError(null);

      await apiClient.deleteWord(wordId);
      setExistingWords(existingWords.filter((w) => w.id !== wordId));

      setSuccessMessage("Word deleted successfully!");
      setTimeout(() => setSuccessMessage(null), 3000);

      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete word");
      return false;
    }
  };

  return {
    // States
    isLoading,
    error,
    setError,
    successMessage,
    setSuccessMessage,
    title,
    setTitle,
    icon,
    setIcon,
    description,
    setDescription,
    category,
    setCategory,
    hasUnsavedChanges,
    isSaving,
    existingWords,
    isLoadingWords,
    // Actions
    handleSave,
    handleDelete,
    loadWords,
    handleAddWord,
    handleUpdateWord,
    handleDeleteWord,
    router,
  };
}
