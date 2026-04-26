// Priority: Medical > Food/Water > Shelter > Others
const CATEGORY_PRIORITY = {
  Medical: 4,
  Food: 3,
  Water: 3,
  Shelter: 2,
  Clothing: 1,
  Other: 0
};

exports.computePriority = (items) => {
  const maxScore = Math.max(...items.map(i => CATEGORY_PRIORITY[i.category] || 0));
  if (maxScore >= 4) return 'Critical';
  if (maxScore === 3) return 'High';
  if (maxScore === 2) return 'Medium';
  return 'Low';
};