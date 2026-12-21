export function authReturnPath(value: string | null): string {
  if (!value || !/^\/(?![\/\\])[^\\\u0000-\u0020\u007f]*$/.test(value)) return "/dashboard";
  return value;
}
