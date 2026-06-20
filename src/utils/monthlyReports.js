export function getMonthlyReports(
  transactions,
  target
) {
  const reports = {};

  transactions.forEach((item) => {
    const date = new Date(item.date);

    const key =
      String(
        date.getMonth() + 1
      ).padStart(2, "0") +
      "/" +
      date.getFullYear();

    if (!reports[key]) {
      reports[key] = {
        income: 0,
        expense: 0,
      };
    }

    if (item.type === "thu") {
      reports[key].income += Number(
        item.amount
      );
    } else {
      reports[key].expense += Number(
        item.amount
      );
    }
  });

  return Object.entries(reports).map(
    ([month, data]) => ({
      month,
      income: data.income,
      expense: data.expense,
      profit:
        data.income - data.expense,
      success:
        data.income >= target,
    })
  );
}