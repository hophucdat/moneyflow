import { useEffect, useMemo, useState } from "react";
import { getMonthlyReports } from "../utils/monthlyReports";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";

import { Bar, Pie } from "react-chartjs-2";

import { db } from "../firebase";
import { collection, getDocs } from "firebase/firestore";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend
);

export default function Dashboard() {
  const [transactions, setTransactions] = useState([]);
  const [target, setTarget] = useState(0);

  const [darkMode, setDarkMode] = useState(
    document.documentElement.classList.contains("dark")
  );

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setDarkMode(
        document.documentElement.classList.contains("dark")
      );
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  // 🔥 FIREBASE LOAD DATA (THAY localStorage)
  const loadData = async () => {
    try {
      const snap = await getDocs(collection(db, "transactions"));

      const data = snap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setTransactions(data);

      // tạm giữ localStorage cho target (chưa migrate settings)
      setTarget(Number(localStorage.getItem("monthTarget")) || 0);
    } catch (err) {
      console.log("Load error:", err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const {
    income,
    expense,
    profit,
    todayIncome,
    todayExpense,
    todayProfit,
    expenseTransactions,
  } = useMemo(() => {
    let totalIncome = 0;
    let totalExpense = 0;

    const today = new Date().toISOString().split("T")[0];

    let todayIncome = 0;
    let todayExpense = 0;

    const expenseList = [];

    transactions.forEach((item) => {
      const amount = Number(item.amount) || 0;

      if (item.type === "thu") {
        totalIncome += amount;

        if (item.date === today) {
          todayIncome += amount;
        }
      } else {
        totalExpense += amount;
        expenseList.push(item);

        if (item.date === today) {
          todayExpense += amount;
        }
      }
    });

    return {
      income: totalIncome,
      expense: totalExpense,
      profit: totalIncome - totalExpense,

      todayIncome,
      todayExpense,
      todayProfit: todayIncome - todayExpense,

      expenseTransactions: expenseList,
    };
  }, [transactions]);

  const reports = useMemo(() => {
    return getMonthlyReports(transactions, target).sort((a, b) =>
      b.month.localeCompare(a.month)
    );
  }, [transactions, target]);

  const progress =
    target > 0
      ? Math.min(Math.round((income / target) * 100), 100)
      : 0;

  const progressColor =
    progress >= 100
      ? "bg-green-500"
      : progress >= 70
      ? "bg-yellow-500"
      : "bg-cyan-500";

  const handleTarget = () => {
    const value = prompt(
      "Nhập chỉ tiêu tháng",
      target.toLocaleString("vi-VN")
    );

    if (!value) return;

    const cleanValue = Number(value.replace(/\D/g, ""));
    if (!cleanValue) return;

    localStorage.setItem("monthTarget", cleanValue);
    setTarget(cleanValue);
  };

  const chartData = {
    labels: ["Thu", "Chi"],
    datasets: [
      {
        label: "VNĐ",
        data: [income, expense],
        backgroundColor: ["#22c55e", "#ef4444"],
        borderRadius: 10,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        labels: {
          color: darkMode ? "#f8fafc" : "#0f172a",
        },
      },
    },
    scales: {
      x: {
        ticks: {
          color: darkMode ? "#f8fafc" : "#334155",
        },
        grid: {
          color: darkMode ? "#334155" : "#cbd5e1",
        },
      },
      y: {
        ticks: {
          color: darkMode ? "#f8fafc" : "#334155",
        },
        grid: {
          color: darkMode ? "#334155" : "#cbd5e1",
        },
      },
    },
  };

  const pieOptions = {
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          color: darkMode ? "#f8fafc" : "#0f172a",
        },
      },
    },
  };

  const pieData = useMemo(() => {
    const categorySummary = {};

    expenseTransactions.forEach((item) => {
      const category = item.category || "Khác";

      categorySummary[category] =
        (categorySummary[category] || 0) + Number(item.amount);
    });

    return {
      labels: Object.keys(categorySummary),
      datasets: [
        {
          data: Object.values(categorySummary),
          backgroundColor: [
            "#22c55e",
            "#3b82f6",
            "#f59e0b",
            "#ef4444",
            "#8b5cf6",
            "#14b8a6",
            "#ec4899",
            "#6366f1",
          ],
          borderWidth: 0,
        },
      ],
    };
  }, [expenseTransactions]);

  const topExpenses = useMemo(() => {
    return [...expenseTransactions]
      .sort((a, b) => Number(b.amount) - Number(a.amount))
      .slice(0, 5);
  }, [expenseTransactions]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <h1 className="text-3xl font-bold">Dashboard</h1>

        <button
          onClick={handleTarget}
          className="bg-cyan-500 hover:bg-cyan-600 text-white px-4 py-2 rounded-xl"
        >
          Đặt Chỉ Tiêu
        </button>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card title="Tổng Thu" value={income} bg="bg-green-600" />
        <Card title="Tổng Chi" value={expense} bg="bg-red-600" />
        <Card title="Lời / Lỗ" value={profit} bg="bg-blue-600" />
        <Card title="Chỉ Tiêu" value={target} bg="bg-purple-600" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card title="Thu Hôm Nay" value={todayIncome} bg="bg-emerald-600" />
        <Card title="Chi Hôm Nay" value={todayExpense} bg="bg-orange-600" />
        <Card title="Lãi Hôm Nay" value={todayProfit} bg="bg-cyan-600" />
      </div>

      {/* Progress */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl">
        <div className="flex justify-between mb-3">
          <span>Tiến độ</span>
          <span>{progress}%</span>
        </div>

        <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded-full">
          <div
            style={{ width: `${progress}%` }}
            className={`h-full rounded-full ${progressColor}`}
          />
        </div>
      </div>

      {/* Chart */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl">
        <Bar data={chartData} options={chartOptions} />
      </div>

      {/* Pie + Top */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl">
          {expenseTransactions.length > 0 ? (
            <Pie data={pieData} options={pieOptions} />
          ) : (
            <p>Chưa có dữ liệu</p>
          )}
        </div>

        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-2xl">
          <h2 className="mb-4">Top chi</h2>

          {topExpenses.map((item) => (
            <div key={item.id} className="flex justify-between py-2">
              <div>
                <div>{item.note}</div>
                <div className="text-sm text-gray-400">{item.category}</div>
              </div>

              <div className="text-red-500">
                {Number(item.amount).toLocaleString("vi-VN")} ₫
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Monthly */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl">
        {reports.map((item) => (
          <div key={item.month} className="flex justify-between py-2">
            <div>
              <div>{item.month}</div>
              <div className="text-sm text-gray-400">
                Thu: {item.income} | Chi: {item.expense}
              </div>
            </div>

            <div>{item.success ? "🟢" : "🔴"}</div>
          </div>
        ))}
      </div>

      {/* Status */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl">
        {target > 0 ? (
          income >= target ? (
            <p className="text-green-500">Đạt chỉ tiêu</p>
          ) : (
            <p className="text-red-500">Chưa đạt</p>
          )
        ) : (
          <p>Chưa đặt chỉ tiêu</p>
        )}
      </div>
    </div>
  );
}

function Card({ title, value, bg }) {
  return (
    <div className={`${bg} text-white p-5 rounded-xl`}>
      <div>{title}</div>
      <div className="text-2xl font-bold">
        {Number(value).toLocaleString("vi-VN")} ₫
      </div>
    </div>
  );
}