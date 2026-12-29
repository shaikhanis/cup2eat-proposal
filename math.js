export function monthly(current, edible, uplift, servings, days) {
  return (current - edible + uplift) * servings * days
}
