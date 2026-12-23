FROM python:3.11-slim

ENV PYTHONUNBUFFERED=1 \
    HF_HUB_OFFLINE=1 \
    HOME=/opt/ocr-home

RUN apt-get update && apt-get install -y --no-install-recommends \
      libreoffice-writer fonts-noto-core fonts-noto-extra fonts-noto-ui-core \
      libgl1 libglib2.0-0 libgomp1 \
    && rm -rf /var/lib/apt/lists/* \
    && mkdir -p /opt/ocr-home/.cache

WORKDIR /app
COPY ocr_service/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt
COPY ocr_service/app.py ./app.py
COPY web/reader.py ./reader.py

EXPOSE 8000
CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8000"]
