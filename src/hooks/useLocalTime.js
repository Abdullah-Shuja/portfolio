import { useEffect, useState } from "react";

const REFRESH_MS = 30000;

function readTime(timeZone) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date());
}

// Current time in a given time zone, refreshed every 30 seconds.
export function useLocalTime(timeZone) {
  const [time, setTime] = useState(() => readTime(timeZone));

  useEffect(() => {
    const timer = setInterval(() => setTime(readTime(timeZone)), REFRESH_MS);
    return () => clearInterval(timer);
  }, [timeZone]);

  return time;
}