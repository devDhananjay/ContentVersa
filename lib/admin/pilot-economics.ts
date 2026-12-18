export function calculatePilotContribution({
  billedAccounts,
  monthlyPrice,
  paymentReservePct,
  variableCostPerAccount,
  fixedCost,
}: {
  billedAccounts: number;
  monthlyPrice: number;
  paymentReservePct: number;
  variableCostPerAccount: number;
  fixedCost: number;
}) {
  const gross = billedAccounts * monthlyPrice;
  const reserve = gross * paymentReservePct / 100;
  const variable = billedAccounts * variableCostPerAccount;
  const contribution = gross - reserve - variable - fixedCost;
  const contributionPerAccount = monthlyPrice * (1 - paymentReservePct / 100) - variableCostPerAccount;
  return {
    gross,
    reserve,
    variable,
    contribution,
    breakEvenAccounts: contributionPerAccount > 0 ? Math.ceil(fixedCost / contributionPerAccount) : null,
  };
}
