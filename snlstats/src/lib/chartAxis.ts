// Time steps that land on clean labels (30s up to 2h)
const TIME_STEPS = [30, 60, 120, 300, 600, 900, 1800, 3600, 7200];

export const getAxisTicks = (
  max: number,
  maxIntervals: number,
  isTime: boolean,
  wholeNumbers: boolean,
): number[] => {
  const rough = max / maxIntervals || 1;
  let step: number;

  if (isTime) {
    step = TIME_STEPS.find((s) => s >= rough) ?? Math.ceil(rough / 3600) * 3600;
  } else {
    const power = 10 ** Math.floor(Math.log10(rough));
    step = [1, 2, 5, 10].map((n) => n * power).find((s) => s >= rough)!;
    if (wholeNumbers) step = Math.max(1, Math.ceil(step));
  }

  const count = Math.max(1, Math.ceil(max / step));
  return Array.from({ length: count + 1 }, (_, i) => i * step);
};

export const formatTick = (value: number, isTime: boolean): string => {
  if (!isTime) return String(Number(value.toFixed(2)));
  if (value === 0) return "0";

  const hours = Math.floor(value / 3600);
  const minutes = Math.floor((value % 3600) / 60);
  const secs = value % 60;

  return [hours && `${hours}H`, minutes && `${minutes}M`, secs && `${secs}S`]
    .filter(Boolean)
    .join(" ");
};