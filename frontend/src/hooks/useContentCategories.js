import { useEffect } from "react";
import { useContractRead } from "wagmi";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "../utils/contract";

/**
 * Hook to sync content categories from localStorage to proper content IDs
 * This handles the case where we upload content and need to associate
 * the category with the actual content ID after the transaction confirms
 */
export const useContentCategories = () => {
  // Get latest content count to find newly uploaded content
  const { data: contentCount } = useContractRead({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: "contentCount",
    watch: true,
  });

  useEffect(() => {
    if (!contentCount) return;

    // Check for pending categories
    const pendingKeys = Object.keys(localStorage).filter((key) =>
      key.startsWith("pending_category_")
    );

    if (pendingKeys.length === 0) return;

    // For each pending category, try to match it with recent content
    pendingKeys.forEach(async (key) => {
      try {
        const pendingData = JSON.parse(localStorage.getItem(key));
        if (!pendingData) return;

        // Since we don't have events easily accessible, we'll use a heuristic:
        // Assume the most recent content ID matches the most recent pending upload
        const latestContentId = Number(contentCount);

        // Save the category with the content ID
        localStorage.setItem(
          `content_${latestContentId}_category`,
          pendingData.category
        );

        // Remove the pending entry
        localStorage.removeItem(key);

        console.log(
          `Synced category "${pendingData.category}" to content ID ${latestContentId}`
        );
      } catch (error) {
        console.error("Error syncing category:", error);
      }
    });
  }, [contentCount]);
};

/**
 * Get category for a specific content ID
 * @param {number} contentId - The content ID
 * @returns {string} - The category ID
 */
export const getContentCategory = (contentId) => {
  return localStorage.getItem(`content_${contentId}_category`) || "other";
};

/**
 * Set category for a specific content ID
 * @param {number} contentId - The content ID
 * @param {string} category - The category ID
 */
export const setContentCategory = (contentId, category) => {
  localStorage.setItem(`content_${contentId}_category`, category);
};

/**
 * Get all categories as an object mapping content IDs to categories
 * @returns {object} - Object with contentId as key and category as value
 */
export const getAllContentCategories = () => {
  const categories = {};
  Object.keys(localStorage).forEach((key) => {
    if (key.startsWith("content_") && key.endsWith("_category")) {
      const contentId = key.replace("content_", "").replace("_category", "");
      categories[contentId] = localStorage.getItem(key);
    }
  });
  return categories;
};
