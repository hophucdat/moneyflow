import { Link } from "react-router-dom";
import { useEffect, useMemo, useState, useCallback } from "react";
import { toast } from "react-hot-toast";
import { backupData, restoreData } from "../utils/backup";
import { exportTransactions } from "../utils/exportExcel";
import { getTransactions, deleteTransaction } from "../utils/storage";

// Style constants cho quick filter buttons
const quickFilterStyles = {
  cyan: "bg-cyan-600 hover:bg-cyan-700 active:bg-cyan-800",
  blue: "bg-blue-600 hover:bg-blue-700 active:bg-blue-800",
  indigo: "bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800",
};

export default function ListPage() {
  const [transactions, setTransactions] = useState([]);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [sortType, setSortType] = useState("newest");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [error, setError] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null); // id của transaction cần xóa

  const loadData = useCallback(() => {
  const fetchData = async () => {
    try {
      const data = await getTransactions(); // 🔥 FIX FIREBASE
      setTransactions(Array.isArray(data) ? data : []);
      setError(null);
    } catch (error) {
      console.error("Lỗi khi tải dữ liệu:", error);
      setTransactions([]);
      setError("Không thể tải dữ liệu. Vui lòng thử lại sau.");
      toast.error("Không thể tải dữ liệu");
    }
  };

  fetchData();
}, []);

  useEffect(() => {
    loadData();

    const handleUpdate = () => {
      loadData();
    };

    window.addEventListener("transactionUpdated", handleUpdate);
    window.addEventListener("storage", handleUpdate);

    return () => {
      window.removeEventListener("transactionUpdated", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, [loadData]);

  const setQuickFilter = (type) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const formatDate = (date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    switch (type) {
      case "today": {
        const date = formatDate(today);
        setStartDate(date);
        setEndDate(date);
        toast.success("Đã lọc: Hôm nay");
        break;
      }

      case "week": {
        const start = new Date(today);
        start.setDate(today.getDate() - 6);
        setStartDate(formatDate(start));
        setEndDate(formatDate(today));
        toast.success("Đã lọc: 7 ngày qua");
        break;
      }

      case "month": {
        const start = new Date(today.getFullYear(), today.getMonth(), 1);
        setStartDate(formatDate(start));
        setEndDate(formatDate(today));
        toast.success("Đã lọc: Tháng này");
        break;
      }

      case "clear":
        setSearch("");
        setFilterType("all");
        setSortType("newest");
        setStartDate("");
        setEndDate("");
        toast.success("Đã xóa bộ lọc");
        break;

      default:
        break;
    }
  };

  const confirmDelete = useCallback((id) => {
    setDeleteConfirm(id);
  }, []);

  const handleDeleteConfirmed = useCallback(() => {
    if (!deleteConfirm) return;

    try {
      deleteTransaction(deleteConfirm);
      window.dispatchEvent(new Event("transactionUpdated"));
      toast.success("Đã xóa giao dịch");
    } catch (error) {
      console.error("Lỗi khi xóa giao dịch:", error);
      toast.error("Không thể xóa giao dịch");
    } finally {
      setDeleteConfirm(null);
    }
  }, [deleteConfirm]);

  const handleDeleteCancelled = useCallback(() => {
    setDeleteConfirm(null);
  }, []);

  const handleRestore = useCallback((e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Kiểm tra loại file
    if (!file.name.endsWith('.json')) {
      toast.error("Vui lòng chọn file JSON hợp lệ");
      e.target.value = "";
      return;
    }

    // Hiển thị loading toast
    const loadingToast = toast.loading("Đang khôi phục dữ liệu...");

    restoreData(file, (success) => {
      toast.dismiss(loadingToast);
      
      if (success) {
        toast.success("Khôi phục dữ liệu thành công");
        window.dispatchEvent(new Event("transactionUpdated"));
      } else {
        toast.error("File không hợp lệ hoặc bị hỏng");
      }
    });

    e.target.value = "";
  }, []);

  const filteredData = useMemo(() => {
    try {
      return [...transactions]
        .filter((item) => {
          if (!item || !item.date) return false;

          const keyword = search.trim().toLowerCase();
          
          const matchSearch = !keyword || 
            item.note?.toLowerCase().includes(keyword) ||
            item.category?.toLowerCase().includes(keyword);

          const matchType = filterType === "all" || item.type === filterType;

          // Xử lý ngày tháng an toàn
          let matchStartDate = true;
          let matchEndDate = true;

          if (startDate || endDate) {
            const itemDate = new Date(item.date + "T00:00:00");
            
            if (startDate) {
              const start = new Date(startDate + "T00:00:00");
              matchStartDate = itemDate >= start;
            }
            
            if (endDate) {
              const end = new Date(endDate + "T23:59:59");
              matchEndDate = itemDate <= end;
            }
          }

          return matchSearch && matchType && matchStartDate && matchEndDate;
        })
        .sort((a, b) => {
          const dateA = new Date(a.date + "T00:00:00");
          const dateB = new Date(b.date + "T00:00:00");
          
          if (sortType === "newest") {
            return dateB - dateA;
          }
          return dateA - dateB;
        });
    } catch (error) {
      console.error("Lỗi khi lọc dữ liệu:", error);
      return [];
    }
  }, [transactions, search, filterType, sortType, startDate, endDate]);


  const handleExportExcel = useCallback(() => {
  if (filteredData.length === 0) {
    toast.error("Không có dữ liệu để xuất");
    return;
  }

  try {
    exportTransactions(filteredData);
    toast.success("Xuất Excel thành công");
  } catch (error) {
    console.error("Lỗi khi xuất Excel:", error);
    toast.error("Không thể xuất file Excel");
  }
}, [filteredData]);

  const handleBackup = useCallback(() => {
    try {
      backupData();
      toast.success("Sao lưu dữ liệu thành công");
    } catch (error) {
      console.error("Lỗi khi sao lưu:", error);
      toast.error("Không thể sao lưu dữ liệu");
    }
  }, []);

  
  const totalIncome = useMemo(() => 
    filteredData
      .filter((item) => item.type === "thu")
      .reduce((sum, item) => sum + (Number(item.amount) || 0), 0),
    [filteredData]
  );

  const totalExpense = useMemo(() => 
    filteredData
      .filter((item) => item.type === "chi")
      .reduce((sum, item) => sum + (Number(item.amount) || 0), 0),
    [filteredData]
  );

  const balance = totalIncome - totalExpense;

  const inputClass = `
    w-full p-3 rounded-xl border outline-none transition
    bg-white text-slate-900 border-slate-300
    placeholder:text-slate-400
    focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500
    dark:bg-slate-800 dark:text-white dark:border-slate-700
    dark:placeholder:text-slate-500
  `.trim();

  const cardClass = `
    rounded-2xl border shadow-sm
    bg-white border-slate-200
    dark:bg-slate-900 dark:border-slate-800
  `.trim();

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className={`${cardClass} p-8 text-center`}>
          <div className="text-red-600 text-xl mb-4">⚠️ {error}</div>
          <button 
            onClick={loadData}
            className="bg-cyan-600 hover:bg-cyan-700 text-white px-6 py-3 rounded-xl transition"
          >
            Thử lại
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className={`${cardClass} p-6 max-w-md w-full`}>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-3">
              Xác nhận xóa
            </h3>
            <p className="text-slate-600 dark:text-slate-400 mb-6">
              Bạn có chắc muốn xóa giao dịch này? Hành động này không thể hoàn tác.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={handleDeleteCancelled}
                className="bg-slate-600 hover:bg-slate-700 text-white px-4 py-2 rounded-xl transition"
              >
                Hủy
              </button>
              <button
                onClick={handleDeleteConfirmed}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-xl transition"
              >
                Xóa
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
          Danh Sách Giao Dịch
        </h1>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 w-full lg:w-auto">
          <button
            onClick={handleBackup}
            className="bg-yellow-600 hover:bg-yellow-700 active:bg-yellow-800 text-white px-4 py-3 rounded-xl transition transform hover:scale-105"
            title="Sao lưu dữ liệu"
          >
            📦 Backup
          </button>

          <label className="bg-purple-600 hover:bg-purple-700 active:bg-purple-800 text-white px-4 py-3 rounded-xl cursor-pointer transition transform hover:scale-105 text-center">
            📂 Restore
            <input
              hidden
              type="file"
              accept=".json"
              onChange={handleRestore}
            />
          </label>

          <button
            onClick={handleExportExcel}
            disabled={filteredData.length === 0}
            className="bg-green-600 hover:bg-green-700 active:bg-green-800 disabled:bg-slate-400 disabled:cursor-not-allowed dark:disabled:bg-slate-700 text-white px-4 py-3 rounded-xl transition transform hover:scale-105 disabled:hover:scale-100"
            title={filteredData.length === 0 ? "Không có dữ liệu để xuất" : "Xuất ra Excel"}
          >
            📊 Xuất Excel
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-green-500 to-green-700 text-white p-5 rounded-2xl shadow-lg">
          <h3 className="text-green-100">Tổng Thu</h3>
          <p className="text-2xl font-bold mt-2">
            {totalIncome.toLocaleString("vi-VN")} ₫
          </p>
        </div>

        <div className="bg-gradient-to-br from-red-500 to-red-700 text-white p-5 rounded-2xl shadow-lg">
          <h3 className="text-red-100">Tổng Chi</h3>
          <p className="text-2xl font-bold mt-2">
            {totalExpense.toLocaleString("vi-VN")} ₫
          </p>
        </div>

        <div className={`text-white p-5 rounded-2xl shadow-lg ${
          balance >= 0 
            ? "bg-gradient-to-br from-cyan-500 to-cyan-700" 
            : "bg-gradient-to-br from-orange-500 to-orange-700"
        }`}>
          <h3 className="opacity-90">Chênh Lệch</h3>
          <p className="text-2xl font-bold mt-2">
            {balance.toLocaleString("vi-VN")} ₫
          </p>
        </div>

        <div className={`${cardClass} p-5`}>
          <h3 className="text-slate-600 dark:text-slate-400">Tổng Giao Dịch</h3>
          <p className="text-2xl font-bold mt-2 text-slate-900 dark:text-white">
            {filteredData.length}
          </p>
        </div>
      </div>

      <div className={`${cardClass} p-4 space-y-4`}>
        <div className="flex flex-wrap gap-2">
          {[
            { label: "Hôm nay", value: "today", color: "cyan" },
            { label: "7 ngày qua", value: "week", color: "blue" },
            { label: "Tháng này", value: "month", color: "indigo" },
          ].map(({ label, value, color }) => (
            <button
              key={value}
              onClick={() => setQuickFilter(value)}
              className={`${quickFilterStyles[color]} text-white px-4 py-2 rounded-xl transition transform hover:scale-105`}
            >
              {label}
            </button>
          ))}
          
          <button
            onClick={() => setQuickFilter("clear")}
            className="bg-slate-600 hover:bg-slate-700 active:bg-slate-800 text-white px-4 py-2 rounded-xl transition transform hover:scale-105"
          >
            ✕ Xóa bộ lọc
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
          <input
            type="text"
            placeholder="🔍 Tìm kiếm giao dịch..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={inputClass}
          />

          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className={inputClass}
            title="Ngày bắt đầu"
          />

          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className={inputClass}
            title="Ngày kết thúc"
          />

          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className={inputClass}
          >
            <option value="all">📋 Tất cả giao dịch</option>
            <option value="thu">💰 Chỉ thu nhập</option>
            <option value="chi">💸 Chỉ chi tiêu</option>
          </select>

          <select
            value={sortType}
            onChange={(e) => setSortType(e.target.value)}
            className={inputClass}
          >
            <option value="newest">🆕 Mới nhất trước</option>
            <option value="oldest">📅 Cũ nhất trước</option>
          </select>
        </div>
      </div>

      {/* Desktop Table */}
      <div className={`${cardClass} hidden md:block overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px]">
            <thead>
              <tr className="bg-gradient-to-r from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-700 text-left">
                <th className="p-4 font-semibold">Ngày</th>
                <th className="p-4 font-semibold">Loại</th>
                <th className="p-4 font-semibold">Danh Mục</th>
                <th className="p-4 font-semibold text-right">Số Tiền</th>
                <th className="p-4 font-semibold">Nội Dung</th>
                <th className="p-4 font-semibold text-center">Trạng Thái</th>
                <th className="p-4 font-semibold text-center">Hành Động</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan="7" className="p-12 text-center text-slate-500 dark:text-slate-400">
                    <div className="text-4xl mb-3">📭</div>
                    <p className="text-lg">Chưa có giao dịch nào</p>
                    <p className="text-sm mt-2">
                      {search || startDate || endDate || filterType !== "all" 
                        ? "Thử điều chỉnh bộ lọc để xem thêm kết quả"
                        : "Hãy thêm giao dịch mới để bắt đầu"}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredData.map((item) => {
                  const target = Number(item.target) || 0;
                  const amount = Number(item.amount) || 0;
                  const success = item.type === "thu" ? amount >= target : true;

                  return (
                    <tr
                      key={item.id}
                      className="border-t border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition"
                    >
                      <td className="p-4 whitespace-nowrap">
                        <div className="font-medium">{item.date}</div>
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-sm ${
                          item.type === "thu" 
                            ? "bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300" 
                            : "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300"
                        }`}>
                          {item.type === "thu" ? "💰 Thu" : "💸 Chi"}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className="px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-sm">
                          {item.category || "Khác"}
                        </span>
                      </td>
                      <td className={`p-4 text-right font-semibold ${
                        item.type === "thu"
                          ? "text-green-600 dark:text-green-400"
                          : "text-red-600 dark:text-red-400"
                      }`}>
                        {amount.toLocaleString("vi-VN")} ₫
                      </td>
                      <td className="p-4 max-w-[250px]">
                        <div className="truncate" title={item.note}>
                          {item.note || "—"}
                        </div>
                      </td>
                      <td className="p-4 text-center">
                        {success ? (
                          <span className="inline-flex items-center gap-1 text-green-600 dark:text-green-400">
                            <span>🟢</span> Đạt
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-red-600 dark:text-red-400">
                            <span>🔴</span> Thiếu
                          </span>
                        )}
                      </td>
                      <td className="p-4">
                        <div className="flex gap-2 justify-center">
                          <Link
                            to={`/edit/${item.id}`}
                            className="bg-cyan-600 hover:bg-cyan-700 active:bg-cyan-800 text-white px-3 py-2 rounded-lg transition transform hover:scale-105"
                            title="Chỉnh sửa giao dịch"
                          >
                            ✏️ Sửa
                          </Link>
                          <button
                            onClick={() => confirmDelete(item.id)}
                            className="bg-red-600 hover:bg-red-700 active:bg-red-800 text-white px-3 py-2 rounded-lg transition transform hover:scale-105"
                            title="Xóa giao dịch"
                          >
                            🗑️ Xóa
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-4">
        {filteredData.length === 0 ? (
          <div className={`${cardClass} p-12 text-center text-slate-500 dark:text-slate-400`}>
            <div className="text-4xl mb-3">📭</div>
            <p className="text-lg">Chưa có giao dịch nào</p>
            <p className="text-sm mt-2">
              {search || startDate || endDate || filterType !== "all" 
                ? "Thử điều chỉnh bộ lọc"
                : "Thêm giao dịch mới để bắt đầu"}
            </p>
          </div>
        ) : (
          filteredData.map((item) => {
            const target = Number(item.target) || 0;
            const amount = Number(item.amount) || 0;
            const success = item.type === "thu" ? amount >= target : true;

            return (
              <div key={item.id} className={`${cardClass} p-4 space-y-4 hover:shadow-md transition-shadow`}>
                <div className="flex justify-between items-start gap-3">
                  <div>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      📅 {item.date}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs ${
                        item.type === "thu" 
                          ? "bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300" 
                          : "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300"
                      }`}>
                        {item.type === "thu" ? "💰 Thu" : "💸 Chi"}
                      </span>
                      <span className="px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-sm">
                        {item.category || "Khác"}
                      </span>
                    </div>
                  </div>
                  <span className={`font-bold text-lg ${
                    item.type === "thu"
                      ? "text-green-600 dark:text-green-400"
                      : "text-red-600 dark:text-red-400"
                  }`}>
                    {item.type === "thu" ? "+" : "-"}{amount.toLocaleString("vi-VN")} ₫
                  </span>
                </div>

                {item.note && (
                  <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg">
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      📝 {item.note}
                    </p>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <div>
                    {success ? (
                      <span className="inline-flex items-center gap-1 text-green-600 dark:text-green-400 text-sm">
                        🟢 Đạt chỉ tiêu
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-red-600 dark:text-red-400 text-sm">
                        🔴 Chưa đạt
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200 dark:border-slate-700">
                  <Link
                    to={`/edit/${item.id}`}
                    className="bg-cyan-600 hover:bg-cyan-700 active:bg-cyan-800 text-white text-center py-3 rounded-xl transition transform hover:scale-105"
                  >
                    ✏️ Sửa
                  </Link>
                  <button
                    onClick={() => confirmDelete(item.id)}
                    className="bg-red-600 hover:bg-red-700 active:bg-red-800 text-white py-3 rounded-xl transition transform hover:scale-105"
                  >
                    🗑️ Xóa
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}