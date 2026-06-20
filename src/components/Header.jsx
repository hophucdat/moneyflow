import { loginWithGoogle, logout } from "../services/auth";
import { useAuth } from "../context/AuthContext";

export default function Header({
  onMenuClick,
  darkMode,
  onToggleDarkMode,
}) {
  const { user } = useAuth();

  return (
    <header
      className="
        sticky
        top-0
        z-30
        flex
        items-center
        justify-between
        gap-4
        px-4
        md:px-6
        py-4
        backdrop-blur
        border-b
        transition-colors
        duration-300
        bg-white/80
        border-slate-200
        dark:bg-slate-950/80
        dark:border-slate-800
      "
    >
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="
            lg:hidden
            text-2xl
            p-2
            rounded-lg
            transition
            hover:bg-slate-200
            dark:hover:bg-slate-800
          "
        >
          ☰
        </button>

        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            MoneyFlow
          </h2>

          <p className="text-sm text-slate-500 dark:text-slate-400">
            Quản lý tài chính cá nhân
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={onToggleDarkMode}
          className="
            flex
            items-center
            gap-2
            px-4
            py-2
            rounded-xl
            transition-all
            duration-300
            bg-slate-200
            hover:bg-slate-300
            dark:bg-slate-800
            dark:hover:bg-slate-700
          "
          aria-label="Chuyển đổi giao diện"
        >
          <span className="text-lg">
            {darkMode ? "☀️" : "🌙"}
          </span>

          <span className="hidden sm:inline">
            {darkMode ? "Chế độ sáng" : "Chế độ tối"}
          </span>
        </button>

        {user ? (
          <div className="flex items-center gap-3">
            <img
              src={user.photoURL}
              alt={user.displayName}
              className="w-10 h-10 rounded-full border border-slate-300 dark:border-slate-700"
            />

            <div className="hidden md:block">
              <p className="text-sm font-medium text-slate-900 dark:text-white">
                {user.displayName}
              </p>

              <p className="text-xs text-slate-500 dark:text-slate-400">
                {user.email}
              </p>
            </div>

            <button
              onClick={logout}
              className="
                px-4
                py-2
                rounded-xl
                bg-red-600
                hover:bg-red-700
                text-white
                transition
              "
            >
              Đăng xuất
            </button>
          </div>
        ) : (
          <button
            onClick={loginWithGoogle}
            className="
              px-4
              py-2
              rounded-xl
              bg-cyan-600
              hover:bg-cyan-700
              text-white
              transition
            "
          >
            Đăng nhập
          </button>
        )}
      </div>
    </header>
  );
}