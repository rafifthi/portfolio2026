export interface JakartaWeather {
  temperature: number;
  code: number;
  isDay: boolean;
  high: number;
  low: number;
  hours: { hour: string; temperature: number; code: number; isDay: boolean }[];
}

/** The WMO weather codes, in words and as an icon. */
export function describeWeather(code: number, isDay: boolean): { label: string; icon: string } {
  if (code === 0) return { label: "Clear", icon: isDay ? "Sun" : "Moon" };
  if (code === 1) return { label: "Mostly clear", icon: isDay ? "Sun" : "Moon" };
  if (code === 2) return { label: "Partly cloudy", icon: isDay ? "CloudSun" : "CloudMoon" };
  if (code === 3) return { label: "Cloudy", icon: "Cloud" };
  if (code <= 48) return { label: "Fog", icon: "CloudFog" };
  if (code <= 57) return { label: "Drizzle", icon: "CloudDrizzle" };
  if (code <= 67) return { label: "Rain", icon: "CloudRain" };
  if (code <= 77) return { label: "Snow", icon: "CloudSnow" };
  if (code <= 86) return { label: "Showers", icon: "CloudRain" };
  return { label: "Thunderstorm", icon: "CloudLightning" };
}
