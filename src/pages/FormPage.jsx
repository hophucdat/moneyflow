
import { toast } from "react-hot-toast";
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

import {
  saveTransaction,
  updateTransaction,
  getTransactionById,
} from "../utils/storage";

export default function FormPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [type, setType] = useState("thu");
  const [date, setDate] = useState("");
  const [target, setTarget] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [category, setCategory] = useState("");
  const [errors, setErrors] = useState({});

  const formatMoney = (value = "") => {
    const number = String(value).replace(/\D/g, "");

    return number.replace(
      /\B(?=(\d{3})+(?!\d))/g,
      "."
    );
  };

  const parseMoney = (value = "") =>
    Number(
      String(value).replace(/\./g, "")
    ) || 0;

  useEffect(() => {
    const load = async () => {
      try {
        if (!id) {
          setDate(
            new Date()
              .toISOString()
              .split("T")[0]
          );

          return;
        }

        const data =
          await getTransactionById(id);

        if (!data) {
          toast.error(
            "Không tìm thấy giao dịch"
          );

          navigate("/list");

          return;
        }

        setDate(data.date || "");
        setType(data.type || "thu");

        setTarget(
          data.target
            ? formatMoney(data.target)
            : ""
        );

        setAmount(
          data.amount
            ? formatMoney(data.amount)
            : ""
        );

        setNote(data.note || "");
        setCategory(data.category || "");
      } catch (error) {
        console.error(error);

        toast.error(
          "Không thể tải dữ liệu"
        );
      }
    };

    load();
  }, [id, navigate]);

  const resetForm = () => {
    setDate(
      new Date().toISOString().split("T")[0]
    );

    setTarget("");
    setAmount("");
    setNote("");
    setCategory("");
    setType("thu");
    setErrors({});
  };

  const validate = () => {
    const newErrors = {};

    if (!date) {
      newErrors.date =
        "Vui lòng chọn ngày";
    }

    if (!amount) {
      newErrors.amount =
        "Vui lòng nhập số tiền";
    }

    if (!category) {
      newErrors.category =
        "Vui lòng chọn danh mục";
    }

    if (!note.trim()) {
      newErrors.note =
        "Vui lòng nhập nội dung";
    }

    setErrors(newErrors);

    return (
      Object.keys(newErrors).length === 0
    );
  };

  const handleSave = async () => {
    if (!validate()) return;

    const transaction = {
      date,
      type,
      category,
      target: parseMoney(target),
      amount: parseMoney(amount),
      note: note.trim(),
    };

    try {
      if (id) {
        await updateTransaction(
          id,
          transaction
        );

        toast.success(
          "Cập nhật giao dịch thành công"
        );
      } else {
        await saveTransaction(transaction);

        toast.success(
          "Lưu giao dịch thành công"
        );
      }

      window.dispatchEvent(
        new Event("transactionUpdated")
      );

      resetForm();

      navigate("/list");
    } catch (error) {
      console.error(error);

      toast.error(
        error.message ||
          "Không thể lưu giao dịch"
      );
    }
  };

  const handleCancel = () => {
    navigate("/list");
  };

  const inputClass = `
    w-full
    p-3
    rounded-xl
    outline-none
    border
    transition
    bg-white
    text-slate-900
    border-slate-300
    placeholder:text-slate-400
    focus:ring-2
    focus:ring-cyan-500
    focus:border-cyan-500

    dark:bg-slate-800
    dark:text-white
    dark:border-slate-700
    dark:placeholder:text-slate-500
  `;

  return (
    <div className="max-w-2xl mx-auto">
      <div
        className="
          rounded-2xl
          shadow-xl
          p-6
          bg-white
          text-slate-900
          border
          border-slate-200

          dark:bg-slate-900
          dark:text-white
          dark:border-slate-800

          space-y-4
        "
      >
        <h1 className="text-3xl font-bold mb-6">
          {id
            ? "Sửa Giao Dịch"
            : "Thêm Giao Dịch"}
        </h1>

        <div>
          <label className="block mb-2 font-medium">
            Ngày
          </label>

          <input
            type="date"
            value={date}
            onChange={(e) =>
              setDate(e.target.value)
            }
            className={inputClass}
          />

          {errors.date && (
            <p className="text-red-500 text-sm mt-1">
              {errors.date}
            </p>
          )}
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Loại
          </label>

          <select
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              setCategory("");
            }}
            className={inputClass}
          >
            <option value="thu">
              💰 Thu
            </option>

            <option value="chi">
              💸 Chi
            </option>
          </select>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Danh mục
          </label>

          <select
            value={category}
            onChange={(e) =>
              setCategory(e.target.value)
            }
            className={inputClass}
          >
            <option value="">
              Chọn danh mục
            </option>

            {type === "thu" ? (
              <>
                <option value="Lương">
                  💵 Lương
                </option>

                <option value="Làm thêm">
                  🛠️ Làm thêm
                </option>

                <option value="Thưởng">
                  🎁 Thưởng
                </option>

                <option value="Kinh doanh">
                  🏪 Kinh doanh
                </option>

                <option value="Khác">
                  📦 Khác
                </option>
              </>
            ) : (
              <>
                <option value="Ăn uống">
                  🍜 Ăn uống
                </option>

                <option value="Xăng xe">
                  ⛽ Xăng xe
                </option>

                <option value="Mua sắm">
                  🛒 Mua sắm
                </option>

                <option value="Điện nước">
                  💡 Điện nước
                </option>

                <option value="Internet">
                  🌐 Internet
                </option>

                <option value="Giải trí">
                  🎮 Giải trí
                </option>

                <option value="Khác">
                  📦 Khác
                </option>
              </>
            )}
          </select>

          {errors.category && (
            <p className="text-red-500 text-sm mt-1">
              {errors.category}
            </p>
          )}
        </div>

        {type === "thu" && (
          <div>
            <label className="block mb-2 font-medium">
              Chỉ tiêu ngày
            </label>

            <input
              value={target}
              onChange={(e) =>
                setTarget(
                  formatMoney(
                    e.target.value
                  )
                )
              }
              className={inputClass}
            />
          </div>
        )}

        <div>
          <label className="block mb-2 font-medium">
            Số tiền
          </label>

          <input
            value={amount}
            onChange={(e) =>
              setAmount(
                formatMoney(
                  e.target.value
                )
              )
            }
            className={inputClass}
          />

          {errors.amount && (
            <p className="text-red-500 text-sm mt-1">
              {errors.amount}
            </p>
          )}
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Nội dung
          </label>

          <textarea
            rows="4"
            value={note}
            onChange={(e) =>
              setNote(e.target.value)
            }
            className={`${inputClass} resize-none`}
          />

          {errors.note && (
            <p className="text-red-500 text-sm mt-1">
              {errors.note}
            </p>
          )}
        </div>

        <div className="flex gap-3 pt-2">
          <button
            onClick={handleSave}
            className="
              px-6
              py-3
              rounded-xl
              font-bold
              text-white
              bg-cyan-600
              hover:bg-cyan-700
              transition
            "
          >
            {id
              ? "Cập Nhật"
              : "Lưu"}
          </button>

          <button
            onClick={handleCancel}
            className="
              px-6
              py-3
              rounded-xl
              font-bold
              text-white
              bg-red-600
              hover:bg-red-700
              transition
            "
          >
            Hủy
          </button>
        </div>
      </div>
    </div>
  );
}

