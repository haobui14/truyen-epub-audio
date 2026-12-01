"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { api } from "@/lib/api";
import { setAuth } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);
    try {
      // Signing up no longer signs you in: the account is created pending an
      // admin decision, so there is no session to store yet.
      if (mode === "signup") {
        const pending = await api.signup(email, password);
        setNotice(pending.message);
        setPassword("");
        setMode("login");
        return;
      }
      const result = await api.login(email, password);
      await setAuth(
        result.access_token,
        {
          user_id: result.user_id,
          email: result.email,
          role: result.role,
        },
        result.refresh_token,
      );
      router.push("/");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Đã xảy ra lỗi");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-sm mx-auto py-12">
      <div className="text-center mb-8">
        {/* The brand mark, not a generic avatar tile. */}
        <Image
          src="/brand/story-flame.svg"
          alt=""
          width={40}
          height={45}
          unoptimized
          className="mx-auto mb-4 h-auto w-10"
        />
        <h1 className="text-2xl text-text">
          {mode === "login" ? "Đăng nhập" : "Tạo tài khoản"}
        </h1>
        <p className="text-base text-text-mute mt-1">
          {mode === "login"
            ? "Đăng nhập để đọc và nghe truyện"
            : "Tài khoản mới cần quản trị viên duyệt trước khi đăng nhập"}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-surface rounded-2xl border border-hairline-soft p-6 space-y-4"
      >
        <div>
          <label
            htmlFor="login-email"
            className="block text-sm font-medium text-text-dim mb-1.5"
          >
            Email
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full h-12 px-3.5 rounded-lg border border-field bg-raised text-text text-base placeholder:text-text-faint outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/40"
            placeholder="email@example.com"
          />
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="block text-sm font-medium text-text-dim mb-1.5"
          >
            Mật khẩu
          </label>
          <input
            id="login-password"
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full h-12 px-3.5 rounded-lg border border-field bg-raised text-text text-base placeholder:text-text-faint outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/40"
            placeholder="Ít nhất 6 ký tự"
          />
        </div>

        {error && (
          <div role="alert" className="text-sm text-vermillion bg-vermillion/10 border border-vermillion/30 px-3.5 py-2.5 rounded-lg">
            {error}
          </div>
        )}

        {notice && (
          <div role="status" className="text-sm text-text bg-accent/10 border border-accent/30 px-3.5 py-2.5 rounded-lg">
            {notice}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="h-12 w-full bg-accent text-ink text-base font-medium rounded-lg hover:bg-accent-dim active:scale-[0.98] disabled:opacity-50 transition-[transform,background-color,opacity] motion-reduce:transition-none motion-reduce:active:scale-100"
        >
          {loading
            ? "Đang xử lý..."
            : mode === "login"
              ? "Đăng nhập"
              : "Tạo tài khoản"}
        </button>

        <div className="text-center text-sm text-text-mute">
          {mode === "login" ? (
            <>
              Chưa có tài khoản?{" "}
              <button
                type="button"
                onClick={() => {
                  setMode("signup");
                  setError("");
                }}
                className="inline-flex min-h-11 items-center font-medium text-accent underline-offset-4 hover:underline"
              >
                Đăng ký
              </button>
            </>
          ) : (
            <>
              Đã có tài khoản?{" "}
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError("");
                }}
                className="inline-flex min-h-11 items-center font-medium text-accent underline-offset-4 hover:underline"
              >
                Đăng nhập
              </button>
            </>
          )}
        </div>
      </form>

      <div className="text-center mt-4">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center text-sm text-text-mute underline-offset-4 transition-colors hover:text-text hover:underline"
        >
          Quay lại trang chủ
        </Link>
      </div>
    </div>
  );
}
