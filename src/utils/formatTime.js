/**
 * Formats a duration in seconds into an MM:SS time string.
 * Pad numbers with leading zeros where necessary.
 * e.g., 65 seconds -> "01:05"
 */
export function formatTime(seconds) {
  if (seconds < 0) return "00:00";
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  const paddedMinutes = String(minutes).padStart(2, '0');
  const paddedSeconds = String(remainingSeconds).padStart(2, '0');
  return `${paddedMinutes}:${paddedSeconds}`;
}
