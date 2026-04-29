export const formatINR = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

export const PLAN_PRICES = {
  monthly: 850,
  yearly: 8500,
} as const;

export const planMonthlyEquivalent = (plan: "monthly" | "yearly") =>
  plan === "monthly" ? PLAN_PRICES.monthly : Math.round(PLAN_PRICES.yearly / 12);
