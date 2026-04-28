// Token map — lives in server memory for the session.
// In production this would be persisted to the DB or Redis.

const tokenMap = new Map<string, string>();
const reverseMap = new Map<string, string>();
let counter = 1;

export function anonymize(realName: string, prefix: string): string {
  const key = `${prefix}:${realName}`;
  if (tokenMap.has(key)) return tokenMap.get(key)!;
  const token = `${prefix}_${counter.toString(16).padStart(4, "0").toUpperCase()}`;
  counter++;
  tokenMap.set(key, token);
  reverseMap.set(token, realName);
  return token;
}

export function deanonymize(token: string): string {
  return reverseMap.get(token) ?? token;
}

export function deanonymizeText(text: string): string {
  let result = text;
  for (const [token, real] of reverseMap) {
    result = result.replaceAll(token, real);
  }
  return result;
}
