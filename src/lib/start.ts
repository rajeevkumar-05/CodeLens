/** Passes a review or scan request from one page to the next without putting "run this now" in a link anyone could send. */
const KEY = "codelens.start";
export function setStart(value: string) {
  try {
    sessionStorage.setItem(KEY, value);
  } catch {
    /* storage blocked: the next page still has the field filled in from its address */
  }
}
function takeStart(): string | null {
  try {
    const v = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    return v;
  } catch {
    return null;
  }
}
/** Runs once the page has settled, so a mount that React immediately undoes does not use the request up. */
export function onStart(run: (value: string) => void): () => void {
  const timer = setTimeout(() => {
    const value = takeStart();
    if (value) run(value);
  });
  return () => clearTimeout(timer);
}
