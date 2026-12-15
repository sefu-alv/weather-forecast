export function city(value) {
  const name = value.trim();
  return name.length <= 100 && /\p{L}/u.test(name) ? name : "";
}
