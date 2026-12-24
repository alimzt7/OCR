import { Download, FileOutput, Upload } from "lucide-react";

const steps = [{ icon: Upload, title: "فایل را آپلود کن", text: "PDF یا تصویر صفحات کتاب را انتخاب کن." }, { icon: FileOutput, title: "OCR Studio پردازش می‌کند", text: "خطوط و متن فارسی صفحه‌ها شناسایی می‌شوند." }, { icon: Download, title: "خروجی را دریافت کن", text: "TXT، Word و PDF قابل جست‌وجو را دانلود کن." }];

export function LandingFlow() {
  return <section id="how-it-works" className="bg-[#132a21] py-20"><div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12"><div className="text-center"><span className="text-xs font-black tracking-[.18em] text-[#a9d982]">ساده و سریع</span><h2 className="mt-3 text-3xl font-black text-[#e7f3e8] sm:text-4xl">در سه قدم آماده‌ای</h2></div><div className="mt-10 grid gap-4 md:grid-cols-3">{steps.map(({ icon: Icon, title, text }, index) => <div key={title} className="relative rounded-3xl border border-[#2d4b3b] bg-[#152d24] p-6 text-center"><span className="absolute left-5 top-5 text-xs font-black text-[#a0b9a5]">۰{index + 1}</span><span className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#244737] text-[#a9d982]"><Icon size={24} /></span><h3 className="mt-5 text-base font-black text-[#e7f3e8]">{title}</h3><p className="mt-2 text-sm leading-7 text-[#8fa99a]">{text}</p></div>)}</div></div></section>;
}
