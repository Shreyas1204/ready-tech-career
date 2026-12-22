#!/bin/sh
# Runs inside the hardened rtc-runner container.
# Expected environment variables:
#   RTC_LANG   : c | cpp | java
#   RTC_COUNT  : number of test cases (/src/in_0 .. /src/in_{N-1})
#   RTC_TIMEOUT: per-test timeout in seconds (default 2)
set -u

LANG="${RTC_LANG:-}"
COUNT="${RTC_COUNT:-0}"
TIMEOUT_SEC="${RTC_TIMEOUT:-2}"
WORK="/tmp/work"
OUT_LIMIT=16384

mkdir -p "$WORK"

# --- Compile Step ---
compile_start=$(date +%s%3N)
case "$LANG" in
  c)
    timeout 6s gcc -O2 -std=c17 /src/main.c -o "$WORK/a.out" -lm >"$WORK/compile.err" 2>&1
    ;;
  cpp)
    timeout 6s g++ -O2 -std=c++17 /src/main.cpp -o "$WORK/a.out" -lm >"$WORK/compile.err" 2>&1
    ;;
  java)
    timeout 10s javac -J-Xmx128m -d "$WORK" /src/Main.java >"$WORK/compile.err" 2>&1
    ;;
  *)
    echo "Unsupported language: $LANG" >&2
    exit 2
    ;;
esac
compile_rc=$?
compile_end=$(date +%s%3N)
compile_ms=$((compile_end - compile_start))

if [ "$compile_rc" -ne 0 ]; then
  printf "___RTC_COMPILE_ERROR___\n"
  head -c "$OUT_LIMIT" "$WORK/compile.err"
  exit 0
fi

# --- Execute Each Test Case ---
i=0
while [ "$i" -lt "$COUNT" ]; do
  t_start=$(date +%s%3N)
  in_file="/src/in_${i}"
  out_file="$WORK/out_${i}"
  err_file="$WORK/err_${i}"

  case "$LANG" in
    c|cpp)
      timeout "${TIMEOUT_SEC}s" "$WORK/a.out" <"$in_file" >"$out_file" 2>"$err_file"
      rc=$?
      ;;
    java)
      timeout "${TIMEOUT_SEC}s" java -Xmx96m -XX:+UseSerialGC -cp "$WORK" Main <"$in_file" >"$out_file" 2>"$err_file"
      rc=$?
      ;;
  esac
  t_end=$(date +%s%3N)
  t_ms=$((t_end - t_start))

  out_b64=$(head -c "$OUT_LIMIT" "$out_file" | base64 -w 0)
  err_b64=$(head -c "$OUT_LIMIT" "$err_file" | base64 -w 0)

  printf "___RTC_CASE___:%s:%s:%s:%s:%s\n" "$i" "$rc" "$t_ms" "$out_b64" "$err_b64"
  i=$((i + 1))
done

printf "___RTC_DONE___:%s\n" "$compile_ms"
