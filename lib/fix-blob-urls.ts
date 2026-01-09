/**
 * Utility to fix words with blob URLs in database
 * Run this script ONCE to clean up all words with invalid blob URLs
 */

import { apiClient } from "./api_backup";

/**
 * Fix all words that have blob URLs
 * This should be run as a one-time migration
 */
export async function fixBlobUrls() {
  console.log("🔍 Scanning for words with blob URLs...");

  try {
    // Get all vocabulary sets
    const sets = await apiClient.getVocabularySets();
    console.log(`📚 Found ${sets.length} vocabulary sets`);

    let fixedCount = 0;
    let errorCount = 0;

    for (const set of sets) {
      if (!set.id) continue;

      // Get words for this set
      const fullSet = await apiClient.getVocabularySetWithWords(set.id);

      if (!fullSet.words || fullSet.words.length === 0) continue;

      for (const word of fullSet.words) {
        if (!word.id) continue;

        let needsUpdate = false;
        const updates: any = {};

        // Check if audioUrl is a blob URL
        if (word.audioUrl && word.audioUrl.startsWith("blob:")) {
          console.log(
            `⚠️  Found blob URL in word "${word.english}":`,
            word.audioUrl
          );

          // Option 1: Generate TTS audio
          try {
            const ttsUrl = `/api/tts?text=${encodeURIComponent(
              word.english
            )}&voice=female`;
            updates.audioUrl = ttsUrl;
            updates.audioType = "TTS";
            needsUpdate = true;
            console.log(`  → Replacing with TTS: ${ttsUrl}`);
          } catch (err) {
            // Option 2: Remove audio completely
            updates.audioUrl = "";
            updates.audioType = null;
            needsUpdate = true;
            console.log(`  → Removing audio (TTS failed)`);
          }
        }

        // Check if imageUrl is a blob URL
        if (word.imageUrl && word.imageUrl.startsWith("blob:")) {
          console.log(`⚠️  Found blob URL in image for "${word.english}"`);
          // Remove blob image URL
          updates.imageUrl = "";
          updates.imageType = null;
          needsUpdate = true;
        }

        // Update the word if needed
        if (needsUpdate) {
          try {
            await apiClient.updateWord(word.id, updates);
            fixedCount++;
            console.log(`  ✅ Fixed word "${word.english}"`);
          } catch (err) {
            errorCount++;
            console.error(`  ❌ Failed to fix word "${word.english}":`, err);
          }
        }
      }
    }

    console.log("\n📊 Summary:");
    console.log(`  ✅ Fixed: ${fixedCount} words`);
    console.log(`  ❌ Errors: ${errorCount} words`);

    return { fixedCount, errorCount };
  } catch (error) {
    console.error("❌ Error scanning vocabulary sets:", error);
    throw error;
  }
}

/**
 * Fix a single word with blob URL
 */
export async function fixSingleWord(wordId: number) {
  console.log(`🔧 Fixing word ID: ${wordId}`);

  try {
    // Get word details
    const word = await apiClient.getVocabularySetWithWords(wordId);

    const updates: any = {};

    // Fix audio blob URL
    if (word.audioUrl && word.audioUrl.startsWith("blob:")) {
      const ttsUrl = `/api/tts?text=${encodeURIComponent(
        word.english
      )}&voice=female`;
      updates.audioUrl = ttsUrl;
      updates.audioType = "TTS";
    }

    // Fix image blob URL
    if (word.imageUrl && word.imageUrl.startsWith("blob:")) {
      updates.imageUrl = "";
      updates.imageType = null;
    }

    if (Object.keys(updates).length > 0) {
      await apiClient.updateWord(wordId, updates);
      console.log(`✅ Fixed word "${word.english}"`);
      return true;
    } else {
      console.log(`ℹ️  Word "${word.english}" has no blob URLs`);
      return false;
    }
  } catch (error) {
    console.error(`❌ Failed to fix word ${wordId}:`, error);
    throw error;
  }
}

/**
 * Validate that no blob URLs exist
 */
export async function validateNoBlobUrls() {
  console.log("🔍 Validating no blob URLs exist...");

  const sets = await apiClient.getVocabularySets();
  const problems: Array<{
    setId: number;
    wordId: number;
    english: string;
    field: string;
  }> = [];

  for (const set of sets) {
    if (!set.id) continue;

    const fullSet = await apiClient.getVocabularySetWithWords(set.id);

    if (!fullSet.words) continue;

    for (const word of fullSet.words) {
      if (!word.id) continue;

      if (word.audioUrl && word.audioUrl.startsWith("blob:")) {
        problems.push({
          setId: set.id,
          wordId: word.id,
          english: word.english,
          field: "audioUrl",
        });
      }

      if (word.imageUrl && word.imageUrl.startsWith("blob:")) {
        problems.push({
          setId: set.id,
          wordId: word.id,
          english: word.english,
          field: "imageUrl",
        });
      }
    }
  }

  if (problems.length === 0) {
    console.log("✅ No blob URLs found!");
    return true;
  } else {
    console.log(`❌ Found ${problems.length} blob URLs:`);
    problems.forEach((p) => {
      console.log(
        `  - Word "${p.english}" (ID: ${p.wordId}) has blob URL in ${p.field}`
      );
    });
    return false;
  }
}
