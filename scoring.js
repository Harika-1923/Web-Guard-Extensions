// utils/scoring.js
export const calculateSecurityScore = (data) => {
  let score = 100;

  // Requirement: Detect HTTPS 
  if (!data.isHttps) score -= 40;

  // Requirement: Detect Trackers & Cookies 
  const trackerPenalty = data.trackerCount * 5;
  const cookiePenalty = data.cookieCount * 2;

  score = score - trackerPenalty - cookiePenalty;
  return Math.max(0, score);
};

// Requirement: Classify risk levels 
export const getRiskLevel = (score) => {
  if (score >= 80) return { label: 'Low', color: 'bg-green-500', desc: 'Minimal threats detected.' };
  if (score >= 50) return { label: 'Medium', color: 'bg-yellow-500', desc: 'Some tracking scripts active.' };
  if (score >= 30) return { label: 'High', color: 'bg-orange-500', desc: 'Multiple privacy risks found.' };
  return { label: 'Critical', color: 'bg-red-500', desc: 'Unsecured connection or heavy tracking.' };
};