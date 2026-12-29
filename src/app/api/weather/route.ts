import { NextResponse } from "next/server";
import type { JakartaWeather } from "@/lib/weather";

const SOURCE =
  "https://api.open-meteo.com/v1/forecast?latitude=-6.2&longitude=106.82&current=temperature_2m,weather_code,is_day&hourly=temperature_2m,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min&timezone=Asia%2FJakarta&forecast_days=2";

/** Jakarta's weather now and over the next hours. Asked for here, so visitors never contact the weather service. */
export async function GET() {
  try {
    const response = await fetch(SOURCE, { next: { revalidate: 900 }, signal: AbortSignal.timeout(6000) });
    if (!response.ok) return NextResponse.json({ error: "The weather service did not answer." }, { status: 502 });
    const { current, hourly, daily } = await response.json();
    // Local times look like 2026-12-29T17:45; the first thirteen characters are the hour.
    const from = Math.max(0, (hourly.time as string[]).findIndex((time) => time.slice(0, 13) === current.time.slice(0, 13)));
    const weather: JakartaWeather = {
      temperature: Math.round(current.temperature_2m),
      code: current.weather_code,
      isDay: current.is_day === 1,
      high: Math.round(daily.temperature_2m_max[0]),
      low: Math.round(daily.temperature_2m_min[0]),
      hours: (hourly.time as string[]).slice(from + 1, from + 7).map((time, offset) => ({
        hour: time.slice(11, 13),
        temperature: Math.round(hourly.temperature_2m[from + 1 + offset]),
        code: hourly.weather_code[from + 1 + offset],
        isDay: hourly.is_day[from + 1 + offset] === 1,
      })),
    };
    return NextResponse.json(weather);
  } catch {
    return NextResponse.json({ error: "The weather service did not answer." }, { status: 502 });
  }
}
