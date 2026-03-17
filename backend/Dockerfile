FROM python:3.11-slim

# set working directory
WORKDIR /app

# install mysql dependencies
RUN apt-get update && apt-get install -y \
    build-essential \
    default-libmysqlclient-dev \
    pkg-config \
    && rm -rf /var/lib/apt/lists/*

# copy requirements
COPY requirements.txt .

# install python dependencies
RUN pip install --no-cache-dir -r requirements.txt

# copy project files
COPY . .

# expose port
EXPOSE 8000

# run migrations and start server
CMD ["gunicorn", "core.wsgi:application", "--bind", "0.0.0.0:8000"]