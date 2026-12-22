export const limits = Object.freeze({ worth: [250, 20000], leads: [5, 100], close: [1, 50] });

export function calculateRevenue(input) {
  if (!input || typeof input !== "object" || Array.isArray(input))
    throw new RangeError("Enter customer value, leads, and close rate.");
  for (const [key, [min, max]] of Object.entries(limits)) {
    if (
      typeof input[key] !== "number" ||
      !Number.isFinite(input[key]) ||
      input[key] < min ||
      input[key] > max
    )
      throw new RangeError(`${key} must be between ${min} and ${max}.`);
  }
  const customers = Math.round(input.leads * input.close) / 100;
  const monthly = Math.round(input.worth * customers * 100) / 100;
  return { customers, monthly, yearly: Math.round(monthly * 1200) / 100 };
}

export function money(value) {
  return `R${new Intl.NumberFormat("en-ZA", { maximumFractionDigits: 0 }).format(value).replace(/\s/g, ",")}`;
}
