export const mobile = /^[6-9][0-9]{9}$/;
export const pin = /^[1-9][0-9]{5}$/;
export const today = () =>
  new Date(Date.now() + 19800000).toISOString().slice(0, 10);
const words =
  /^(?=.{2,64}$)[\p{L}][\p{L}\p{M}]*(?:[ .’'-]+[\p{L}][\p{L}\p{M}]*)*\.?$/u;
export function issue(name, value) {
  if (typeof value !== "string" || !value.trim()) return "Complete this field.";
  if (name === "Phone" && !mobile.test(value))
    return "Enter exactly 10 digits starting with 6–9, without +91.";
  if (name === "PIN" && !pin.test(value))
    return "Enter a six-digit PIN starting with 1–9.";
  if (["Name", "City"].includes(name) && !words.test(value.trim()))
    return "Use 2–64 characters with letters, spaces or punctuation.";
  if (
    name === "Date" &&
    (!/^\d{4}-\d\d-\d\d$/.test(value) ||
      !Number.isFinite(Date.parse(value)) ||
      new Date(value).toISOString().slice(0, 10) !== value ||
      value < today())
  )
    return "Choose today or a future date.";
  return "";
}
export function validLead(d) {
  if (
    d.consent !== "on" ||
    !["Name", "City", "Phone", "PIN"].every((k) => !issue(k, d[k]))
  )
    return false;
  if (d.Date !== undefined && issue("Date", d.Date)) return false;
  if (
    typeof d.message !== "string" ||
    !d.message.trim() ||
    d.message.length > 2000
  )
    return false;
  if (!Array.isArray(d.items) || !d.items.length || d.items.length > 100)
    return false;
  if (
    d.Business !== undefined &&
    (!d.Business ||
      typeof d.Business !== "string" ||
      d.Business.length > 60 ||
      !d.Date ||
      ![d.Guests, d.Servings].every(
        (n) => typeof n === "string" && /^[1-9]\d{0,5}$/.test(n),
      ) ||
      d.items.length !== 1 ||
      d.items[0]?.qty !== Number(d.Guests) * Number(d.Servings))
  )
    return false;
  return d.items.every(
    (x) =>
      x &&
      Number.isInteger(x.qty) &&
      x.qty >= 1 &&
      x.qty <= 999999 &&
      Number.isInteger(x.id) &&
      x.id >= 0 &&
      x.id < 5 &&
      (x.pack === undefined ||
        (typeof x.pack === "string" && x.pack.length <= 100)),
  );
}
