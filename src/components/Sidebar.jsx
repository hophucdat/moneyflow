import { Link, useLocation } from "react-router-dom";
import { useEffect, useMemo, useState, useCallback } from "react";
import { getTransactions } from "../utils/storage";

export default function Sidebar({ isOpen, onClose }) {
  const location = useLocation();
  const [transactions, setTransactions] = useState([]);

  // =========================
  // LOAD DATA FIREBASE
  // =========================
  const loadData = useCallback(async () => {
    try {
      const data = await getTransactions();
      setTransactions(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Lỗi load sidebar:", error);
      setTransactions([]);
    }
  }, []);

  useEffect(() => {
    loadData();

    const handleUpdate = () => loadData();

    window.addEventListener("transactionUpdated", handleUpdate);

    return () => {
      window.removeEventListener("transactionUpdated", handleUpdate);
    };
  }, [loadData]);

  // =========================
  // CALC STATS (OPTIMIZED)
  // =========================
  const { totalIncome, totalExpense, balance } = useMemo(() => {
    let income = 0;
    let expense = 0;

    for (const item of transactions) {
      const amount = Number(item.amount || 0);

      if (item.type === "thu") income += amount;
      else if (item.type === "chi") expense += amount;
    }

    return {
      totalIncome: income,
      totalExpense: expense,
      balance: income - expense,
    };
  }, [transactions]);

  // =========================
  // MENU
  // =========================
  const menu = [
    { name: "Dashboard", path: "/", icon: "📊" },
    { name: "Nhập Form", path: "/form", icon: "➕" },
    { name: "Danh Sách", path: "/list", icon: "📋" },
  ];

  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50 w-72 flex flex-col overflow-hidden
          transition-transform duration-300
          bg-white text-slate-900 border-r border-slate-200
          dark:bg-slate-950 dark:text-white dark:border-slate-800

          ${isOpen ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0 lg:static lg:z-auto
        `}
      >
        {/* HEADER */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800">
          <h1 className="text-3xl font-bold text-cyan-500">
            MoneyFlow
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-2">
            Quản lý thu chi cá nhân
          </p>
        </div>

        {/* STATS */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="bg-slate-100 dark:bg-slate-900 rounded-2xl p-4">
            <p className="text-sm text-slate-500">Tổng giao dịch</p>
            <h2 className="text-3xl font-bold mt-2">
              {transactions.length}
            </h2>
          </div>

          <div className="bg-green-50 border border-green-200 dark:bg-green-600/20 rounded-2xl p-4">
            <p className="text-green-600 text-sm">Tổng thu</p>
            <h3 className="font-bold mt-2 text-green-700 dark:text-green-300">
              {totalIncome.toLocaleString("vi-VN")} ₫
            </h3>
          </div>

          <div className="bg-red-50 border border-red-200 dark:bg-red-600/20 rounded-2xl p-4">
            <p className="text-red-600 text-sm">Tổng chi</p>
            <h3 className="font-bold mt-2 text-red-700 dark:text-red-300">
              {totalExpense.toLocaleString("vi-VN")} ₫
            </h3>
          </div>

          <div className="bg-cyan-50 border border-cyan-200 dark:bg-cyan-600/20 rounded-2xl p-4">
            <p className="text-cyan-600 text-sm">Số dư</p>
            <h3
              className={`font-bold mt-2 ${
                balance >= 0
                  ? "text-cyan-700 dark:text-cyan-300"
                  : "text-orange-600 dark:text-orange-400"
              }`}
            >
              {balance.toLocaleString("vi-VN")} ₫
            </h3>
          </div>

          {/* MENU */}
          <div className="space-y-2 pt-2">
            {menu.map((item) => {
              const active = location.pathname === item.path;

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={onClose}
                  className={`
                    flex items-center gap-3 p-4 rounded-xl transition
                    ${
                      active
                        ? "bg-cyan-500 text-white"
                        : "bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800"
                    }
                  `}
                >
                  <span>{item.icon}</span>
                  <span className="font-medium">{item.name}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* FOOTER */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800">
          <div className="bg-gradient-to-r from-cyan-500 to-blue-600 rounded-2xl p-4 text-white">
            <h3 className="font-bold">MoneyFlow Pro</h3>
            <p className="text-xs mt-1 opacity-90">
              SaaS finance tracking system
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}