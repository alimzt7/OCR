"use client";

import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Lock,
  Mail,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { FormEvent, useState } from "react";

type AuthMode = "signup" | "login";

export default function SignupPage() {
  const [mode, setMode] = useState<AuthMode>("signup");
  const [submitted, setSubmitted] = useState(false);
  const isSignup = mode === "signup";
  function switchMode(nextMode: AuthMode) {
    setMode(nextMode);
    setSubmitted(false);
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0f211b] px-5 py-10 text-[#e7f3e8]">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[30px] border border-[#315441] bg-[#152d24] shadow-2xl shadow-[#09251d]/10 lg:grid-cols-[.9fr_1.1fr]">
        <div className="relative hidden overflow-hidden bg-[#09251d] p-10 text-white lg:block">
          <div className="absolute -left-20 -top-20 size-72 rounded-full border border-[#315441]/60" />
          <Link
            href="/"
            className="relative flex items-center gap-3 text-lg font-black"
          >
            <span className="grid size-11 place-items-center rounded-2xl bg-[#152d24]/10 text-[#a9d982]">
              <BookOpen size={22} />
            </span>{" "}
            OCR Studio
          </Link>
          <div className="relative mt-32">
            <p className="text-sm font-bold text-[#a9d982]">
              {isSignup ? "شروع مسیر دیجیتال‌سازی" : "خوش برگشتی"}
            </p>
            <h1 className="mt-4 text-4xl font-black leading-[1.55]">
              کتاب‌هایت را به تجربه‌ای تازه تبدیل کن.
            </h1>
            <p className="mt-5 text-sm leading-8 text-[#b9d2bf]">
              یک فضای ساده برای استخراج، بازبینی و دریافت متن کتاب‌های اسکن‌شده.
            </p>
            <div className="mt-8 space-y-4 text-sm font-bold text-[#b9d2bf]">
              <p className="flex items-center gap-3">
                <Check size={17} className="text-[#a9d982]" /> شروع سریع و بدون
                پیچیدگی
              </p>
              <p className="flex items-center gap-3">
                <Check size={17} className="text-[#a9d982]" /> خروجی Word و PDF
                قابل جست‌وجو
              </p>
            </div>
          </div>
        </div>
        <div className="p-7 sm:p-12">
          <Link
            href="/"
            className="mb-8 inline-flex items-center gap-2 text-xs font-bold text-[#8fa99a] lg:hidden"
          >
            <ArrowRight size={15} /> بازگشت به صفحهٔ اصلی
          </Link>
          <div className="relative grid grid-cols-2 rounded-2xl bg-[#132a21] p-1.5 text-center text-xs font-extrabold text-[#8fa99a]">
            <span
              className={`absolute inset-y-1.5 w-[calc(50%-6px)] rounded-xl bg-[#244737] shadow-sm transition-[right] duration-300 ease-out ${isSignup ? "right-1.5" : "right-1/2"}`}
            />
            <button
              type="button"
              onClick={() => switchMode("signup")}
              className={`relative z-10 rounded-xl py-3 transition-colors ${isSignup ? "text-[#a9d982]" : ""}`}
            >
              ثبت‌نام
            </button>
            <button
              type="button"
              onClick={() => switchMode("login")}
              className={`relative z-10 rounded-xl py-3 transition-colors ${!isSignup ? "text-[#a9d982]" : ""}`}
            >
              ورود
            </button>
          </div>
          <div key={mode} className="animate-[auth-in_.35s_ease-out]">
            <p className="mt-9 text-xs font-bold tracking-[.14em] text-[#8c9d93]">
              حساب کاربری
            </p>
            <h2 className="mt-3 text-3xl font-black">
              {isSignup ? "ثبت‌نام در OCR Studio" : "ورود به OCR Studio"}
            </h2>
            <p className="mt-3 text-sm leading-7 text-[#8fa99a]">
              {isSignup
                ? "برای مدیریت پروژه‌ها و دسترسی سریع‌تر به خروجی‌ها حساب بساز."
                : "برای ادامهٔ کار و دسترسی به پروژه‌ها وارد حساب خود شو."}
            </p>
            {submitted ? (
              <div className="mt-9 rounded-2xl border border-[#315441] bg-[#1b382d] p-5 text-sm font-bold leading-7 text-[#d7f0dc]">
                {isSignup ? "فرم ثبت‌نام آماده است." : "فرم ورود آماده است."}{" "}
                اتصال به سرویس احراز هویت را در مرحلهٔ بعد اضافه می‌کنیم.
              </div>
            ) : (
              <form onSubmit={submit} className="mt-8 space-y-4">
                {isSignup && (
                  <label className="block">
                    <span className="mb-2 block text-xs font-bold text-[#aac3b0]">
                      نام شما
                    </span>
                    <span className="flex items-center gap-3 rounded-2xl border border-[#2d4b3b] px-4 py-3.5">
                      <UserRound size={17} className="text-[#8ca096]" />
                      <input
                        required
                        placeholder="مثلاً علی محمدی"
                        className="w-full bg-transparent text-sm outline-none placeholder:text-[#8fa99a]"
                      />
                    </span>
                  </label>
                )}
                <label className="block">
                  <span className="mb-2 block text-xs font-bold text-[#aac3b0]">
                    ایمیل
                  </span>
                  <span className="flex items-center gap-3 rounded-2xl border border-[#2d4b3b] px-4 py-3.5">
                    <Mail size={17} className="text-[#8ca096]" />
                    <input
                      required
                      type="email"
                      placeholder="you@example.com"
                      className="w-full bg-transparent text-left text-sm outline-none placeholder:text-[#8fa99a]"
                      dir="ltr"
                    />
                  </span>
                </label>
                <label className="block">
                  <span className="mb-2 block text-xs font-bold text-[#aac3b0]">
                    رمز عبور
                  </span>
                  <span className="flex items-center gap-3 rounded-2xl border border-[#2d4b3b] px-4 py-3.5">
                    <Lock size={17} className="text-[#8ca096]" />
                    <input
                      required
                      minLength={6}
                      type="password"
                      placeholder="حداقل ۶ کاراکتر"
                      className="w-full bg-transparent text-sm outline-none placeholder:text-[#8fa99a]"
                    />
                  </span>
                </label>
                {!isSignup && (
                  <div className="text-left">
                    <button
                      type="button"
                      className="text-xs font-bold text-[#a9d982]"
                    >
                      رمز عبور را فراموش کرده‌ای؟
                    </button>
                  </div>
                )}
                <button className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#247d52] py-4 text-sm font-extrabold text-white transition hover:bg-[#155e41]">
                  {isSignup ? "ساخت حساب کاربری" : "ورود به حساب"}{" "}
                  <ArrowLeft size={17} />
                </button>
              </form>
            )}
          </div>
          <p className="mt-7 text-center text-xs text-[#8b9b92]">
            {isSignup ? "حساب داری؟" : "حساب کاربری نداری؟"}{" "}
            <button
              type="button"
              onClick={() => switchMode(isSignup ? "login" : "signup")}
              className="font-bold text-[#a9d982]"
            >
              {isSignup ? "ورود به حساب" : "ثبت‌نام رایگان"}
            </button>
          </p>
        </div>
      </div>
    </main>
  );
}
