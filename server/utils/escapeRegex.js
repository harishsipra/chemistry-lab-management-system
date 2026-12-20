/**
 * Escape special regular expression characters so user search queries
 * (e.g. chemical formulas like "Fe(III)", "[Fe(SCN)]", "Cu2+")
 * are matched literally in MongoDB $regex queries without throwing syntax errors.
 */
const escapeRegex = (str) => {
  if (typeof str !== 'string') return '';
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

module.exports = escapeRegex;
