export function validateRpcUrl(value) {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error("SWTR_RPC_URL is required.");
  }
  if (/\\s/.test(value)) {
    throw new Error("SWTR_RPC_URL must not contain whitespace.");
  }
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    throw new Error("SWTR_RPC_URL must be a valid absolute HTTP(S) URL.");
  }
  if (!["http:", "https:"].includes(parsed.protocol) || !parsed.hostname) {
    throw new Error("SWTR_RPC_URL must use HTTP(S) and include a hostname.");
  }
  if (parsed.username || parsed.password || parsed.hash) {
    throw new Error("SWTR_RPC_URL must omit credentials and fragments.");
  }
  if (parsed.port && Number(parsed.port) === 0) {
    throw new Error("SWTR_RPC_URL port must be between 1 and 65535.");
  }
  return value;
}
