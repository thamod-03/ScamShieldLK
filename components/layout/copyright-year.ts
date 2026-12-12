/** Current year in Sri Lanka time, computed on the server and passed to the footer. */
export function copyrightYear(): string {
  return new Intl.DateTimeFormat("en", { year: "numeric", timeZone: "Asia/Colombo" }).format(new Date());
}
