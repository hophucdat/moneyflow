import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";

import {
  loginWithGoogle,
  loginWithEmail,
  registerWithEmail,
} from "../services/auth";

export default function LoginPage() {
  const navigate = useNavigate();

  const [mode, setMode] = useState("login"); // login | register

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  const handleGoogle = async () => {
    try {
      await loginWithGoogle();
      toast.success("Login Google thành công");
      navigate("/");
    } catch (e) {
      toast.error("Google login thất bại");
    }
  };

  const handleEmailAuth = async () => {
    if (!email || !password) {
      toast.error("Nhập email và mật khẩu");
      return;
    }

    try {
      setLoading(true);

      if (mode === "login") {
        await loginWithEmail(email, password);
        toast.success("Đăng nhập thành công");
      } else {
        await registerWithEmail(email, password, name);
        toast.success("Đăng ký thành công");
      }

      navigate("/");
    } catch (e) {
      console.log(e);

      if (e.code === "auth/email-already-in-use") {
        toast.error("Email đã tồn tại");
      } else if (e.code === "auth/weak-password") {
        toast.error("Mật khẩu quá yếu (>= 6 ký tự)");
      } else {
        toast.error("Sai thông tin đăng nhập");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-slate-950">
      <div className="w-full max-w-md p-6 bg-white dark:bg-slate-900 rounded-2xl space-y-4 shadow-xl">

        <h1 className="text-2xl font-bold text-center">
          {mode === "login" ? "Đăng nhập" : "Đăng ký"}
        </h1>

        {mode === "register" && (
          <input
            placeholder="Tên hiển thị"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full p-3 rounded-xl border"
          />
        )}

        <input
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full p-3 rounded-xl border"
        />

        <input
          type="password"
          placeholder="Mật khẩu"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full p-3 rounded-xl border"
        />

        <button
          onClick={handleEmailAuth}
          disabled={loading}
          className="w-full p-3 rounded-xl bg-cyan-600 text-white"
        >
          {loading
            ? "Đang xử lý..."
            : mode === "login"
            ? "Đăng nhập"
            : "Đăng ký"}
        </button>

        <button
          onClick={handleGoogle}
          className="w-full p-3 rounded-xl bg-red-500 text-white"
        >
          Đăng nhập Google
        </button>

        <p
          className="text-center text-sm cursor-pointer text-cyan-600"
          onClick={() =>
            setMode(mode === "login" ? "register" : "login")
          }
        >
          {mode === "login"
            ? "Chưa có tài khoản? Đăng ký"
            : "Đã có tài khoản? Đăng nhập"}
        </p>
      </div>
    </div>
  );
}