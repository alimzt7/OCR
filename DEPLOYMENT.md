# استقرار OCR Studio

## معماری

رابط و API در Next.js اجرا می‌شوند. پردازش سنگین OCR، ساخت Word و تبدیل آن به PDF در سرویس جداگانه Python اجرا می‌شود. این جداسازی برای میزبان‌های Next.js مانند Vercel مناسب است و سرویس OCR را می‌توان روی هر میزبان سازگار با Docker اجرا کرد.

## اجرای محلی

برای استفاده از جریان محلی فعلی، متغیرهای سرویس را تنظیم نکنید. اجرای Next همچنان از `venv` ویندوز و Word برای ساخت PDF استفاده می‌کند.

برای آزمایش سرویس Docker، در ریشهٔ مخزن اجرا کنید:

```powershell
$env:OCR_SERVICE_TOKEN = "یک-کلید-تصادفی-طولانی"
docker build -f ocr_service/Dockerfile -t ocr-studio-service .
docker run --rm -p 8000:8000 -e OCR_SERVICE_TOKEN=$env:OCR_SERVICE_TOKEN ocr-studio-service
```

## اجرای آزمایشی روی VPS با Docker Compose

در ریشهٔ مخزن، فایل نمونهٔ متغیرها را به `.env` کپی کنید و مقدار `OCR_SERVICE_TOKEN` را با یک مقدار تصادفی جایگزین کنید. این فایل را در Git قرار ندهید. نمونهٔ فایل `.env` در `.gitignore` مستثنا نشده و Docker نیز آن را از build context کنار می‌گذارد.

```bash
cp deploy.env.example .env
nano .env
sudo docker compose up -d --build
sudo docker compose ps
```

وب فقط روی `127.0.0.1:3000` سرور در دسترس است. برای آزمایش از ویندوز، یک پنجرهٔ PowerShell باز کنید و تونل SSH بسازید:

```powershell
ssh -i "$env:USERPROFILE\.ssh\ocr_studio_vps" -L 3000:127.0.0.1:3000 ali@185.128.164.131
```

تا وقتی این اتصال باز است، `http://localhost:3000` را در مرورگر باز کنید. مدل‌های OCR هنگام اولین پردازش دانلود می‌شوند و در volume دائمی Docker می‌مانند؛ پس اولین کار ممکن است طولانی‌تر باشد و VPS باید به Hugging Face دسترسی داشته باشد.

## تنظیم Next.js در Vercel

در تنظیمات پروژه، Root Directory را روی `web` بگذارید. برای Build Command از `npm run build` و برای نصب از دستور پیش‌فرض npm استفاده کنید. در Environment Variables این دو مقدار را اضافه کنید:

- `OCR_SERVICE_URL`: آدرس عمومی سرویس Docker، بدون اسلش انتهایی
- `OCR_SERVICE_TOKEN`: همان کلیدی که به سرویس Python داده‌اید

در سرویس Python نیز `OCR_SERVICE_TOKEN` باید دقیقاً همین مقدار باشد. آن را در کد، فایل‌های عمومی یا مخزن Git قرار ندهید.

## محدودیت‌های فعلی

سرویس در هر لحظه یک کتاب را پردازش می‌کند و خروجی‌ها را یک ساعت در فضای موقت همان نمونه نگه می‌دارد. برای استفادهٔ چندنمونه‌ای یا پایدار، باید فضای ذخیره‌سازی مشترک و صف کار اضافه شود. مدل‌های OCR در اجرای اول از Hugging Face دانلود و در cache همان نمونه نگهداری می‌شوند؛ بنابراین سرویس در اولین پردازش به دسترسی شبکه نیاز دارد. برای محیط بدون دسترسی شبکه، باید cache مدل‌ها در image یا فضای ذخیره‌سازی پایدار قرار بگیرد.
