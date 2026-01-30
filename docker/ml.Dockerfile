FROM python:3.11-slim
WORKDIR /app
# If you have a requirements.txt in ml/, it will be used; otherwise build proceeds without extra packages.
COPY ml/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt || true
COPY ml .
CMD ["python", "predict.py"]
