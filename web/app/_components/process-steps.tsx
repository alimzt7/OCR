import {
  Check,
  Download,
  FileUp,
  LoaderCircle,
  ScanText,
  Sparkles,
} from "lucide-react";

type ProcessStepsProps = {
  fileSelected: boolean;
  busy: boolean;
  complete: boolean;
};

export function ProcessSteps({
  fileSelected,
  busy,
  complete,
}: ProcessStepsProps) {
  const steps = [
    {
      icon: FileUp,
      title: "انتخاب فایل",
      description: "فایل PDF یا تصویر صفحه‌ها را وارد کن.",
      complete: fileSelected,
    },
    {
      icon: ScanText,
      title: "استخراج متن",
      description: "صفحه‌ها با OCR فارسی پردازش می‌شوند.",
      complete,
      active: busy,
    },
    {
      icon: Download,
      title: "دریافت خروجی",
      description: "فایل TXT، Word یا PDF را دانلود کن.",
      complete,
    },
  ];

  return (
    <section
      id="process"
      aria-labelledby="process-title"
      className="mb-5 scroll-mt-24 rounded-[22px] border border-[#2d4b3b] bg-[#132a21] p-5 sm:p-6"
    >
      <div className="mb-4 flex items-center gap-3">
        <span className="grid size-9 place-items-center rounded-xl bg-[#244737] text-[#7bc892]">
          <Sparkles size={17} />
        </span>
        <div>
          <h3 id="process-title" className="text-sm font-bold">
            مراحل انجام کار
          </h3>
          <p className="mt-0.5 text-[10px] text-[#8fa99a]">
            از فایل اسکن‌شده تا خروجی آمادهٔ دانلود
          </p>
        </div>
      </div>
      <ol className="grid gap-4 sm:grid-cols-3 sm:gap-3">
        {steps.map(
          (
            { icon: Icon, title, description, complete: done, active },
            index,
          ) => (
            <li key={title} className="flex items-start gap-3">
              <span
                className={`relative grid size-9 shrink-0 place-items-center rounded-xl ${done ? "bg-[#244737] text-[#a9d982]" : active && index === 1 ? "bg-[#315441] text-[#d7f0dc]" : "bg-[#1b382d] text-[#8fa99a]"}`}
              >
                {done ? (
                  <Check size={17} />
                ) : active && index === 1 ? (
                  <LoaderCircle size={17} className="animate-spin" />
                ) : (
                  <Icon size={16} />
                )}
              </span>
              <span className="pt-0.5">
                <span className="block text-xs font-bold text-[#d5e5d8]">
                  {title}
                </span>
                <span className="mt-1 block text-[10px] leading-5 text-[#8fa99a]">
                  {description}
                </span>
              </span>
            </li>
          ),
        )}
      </ol>
    </section>
  );
}
