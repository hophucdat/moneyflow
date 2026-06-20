import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

export const exportTransactions = (
  transactions
) => {
  const data = transactions.map(
    (item) => ({
      Ngày: item.date,
      Loại:
        item.type === "thu"
          ? "Thu"
          : "Chi",
      "Số Tiền": item.amount,
      "Nội Dung": item.note,
      "Chỉ Tiêu": item.target,
    })
  );

  const worksheet =
    XLSX.utils.json_to_sheet(data);

  const workbook =
    XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(
    workbook,
    worksheet,
    "BaoCao"
  );

  const excelBuffer =
    XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });

  const fileData = new Blob(
    [excelBuffer],
    {
      type:
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    }
  );

  const now = new Date();

  const fileName =
    `BaoCao_${now.getMonth() + 1}_${now.getFullYear()}.xlsx`;

  saveAs(fileData, fileName);
};