export const backupData = () => {
  const data =
    localStorage.getItem(
      "transactions"
    ) || "[]";

  const blob = new Blob(
    [data],
    {
      type: "application/json",
    }
  );

  const link =
    document.createElement("a");

  link.href =
    URL.createObjectURL(blob);

  link.download =
    `MoneyFlow_Backup_${
      new Date()
        .toISOString()
        .split("T")[0]
    }.json`;

  link.click();
};

export const restoreData = (
  file,
  callback
) => {
  const reader = new FileReader();

  reader.onload = (e) => {
    try {
      const data = JSON.parse(
        e.target.result
      );

      localStorage.setItem(
        "transactions",
        JSON.stringify(data)
      );

      callback(true);
    } catch {
      callback(false);
    }
  };

  reader.readAsText(file);
};