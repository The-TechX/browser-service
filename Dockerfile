FROM debian:bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends chromium xvfb ca-certificates curl fonts-liberation && rm -rf /var/lib/apt/lists/* && useradd -m browser
COPY start.sh /usr/local/bin/start-browser
RUN chmod 755 /usr/local/bin/start-browser
USER browser
ENTRYPOINT ["/usr/local/bin/start-browser"]
