FROM debian:bookworm-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc \
    g++ \
    libc6-dev \
    openjdk-17-jdk-headless \
    coreutils \
    && rm -rf /var/lib/apt/lists/*

# Dedicated unprivileged user for running submitted code
RUN groupadd --gid 10001 runner \
    && useradd --uid 10001 --gid 10001 --no-create-home --shell /usr/sbin/nologin runner

COPY rtc-exec.sh /usr/local/bin/rtc-exec.sh
RUN sed -i 's/\r$//' /usr/local/bin/rtc-exec.sh && chmod 755 /usr/local/bin/rtc-exec.sh

USER 10001:10001
WORKDIR /tmp
