import { useState, useEffect } from "react";

/**
 * Hook to display combined sales from ContentMarketplace + cached LicenseManager purchases
 * Since we can't easily count LicenseManager sales without events/subgraph,
 * we use localStorage to track recent LicenseManager purchases for display
 *
 * @param {bigint|string} contentId - Content ID
 * @param {bigint} marketplaceSales - Sales count from ContentMarketplace (content.totalSales)
 * @returns {number} - Display sales count (marketplace + local cache indicator)
 */
export const useCombinedSalesDisplay = (contentId, marketplaceSales) => {
  const [displaySales, setDisplaySales] = useState(0);

  useEffect(() => {
    const marketplaceSalesNum = Number(marketplaceSales || 0n);

    // Check if there are any LicenseManager purchases for this content (cached locally)
    const licenseManagerPurchasesKey = `lm_purchases_${contentId}`;
    const cachedPurchases = localStorage.getItem(licenseManagerPurchasesKey);
    const licenseManagerCount = cachedPurchases
      ? JSON.parse(cachedPurchases).count
      : 0;

    // Display combined count
    const totalDisplay = marketplaceSalesNum + licenseManagerCount;
    setDisplaySales(totalDisplay);
  }, [contentId, marketplaceSales]);

  return displaySales;
};

/**
 * Utility function to increment the cached LicenseManager purchase count
 * Call this after a successful LicenseManager purchase
 *
 * @param {bigint|string} contentId - Content ID that was purchased
 */
export const incrementLicenseManagerSales = (contentId) => {
  const key = `lm_purchases_${contentId}`;
  const existing = localStorage.getItem(key);
  const current = existing
    ? JSON.parse(existing)
    : { count: 0, timestamp: Date.now() };

  current.count += 1;
  current.timestamp = Date.now();

  localStorage.setItem(key, JSON.stringify(current));

  console.log(
    `📊 LicenseManager sale recorded for content ${contentId}. Total: ${current.count}`
  );
};
