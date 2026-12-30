import { EncryptJWT, jwtDecrypt } from "jose";
import type { HomepageResult } from "./homepage-scan";

export const REPORT_LIFETIME = 3600;
export type Snapshot = HomepageResult & { id: string };

export async function sealReport(page: Snapshot, key: Uint8Array) {
  const seal = (value: Snapshot) => new EncryptJWT({ page: value })
    .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
    .setAudience("homepage-report")
    .setIssuedAt()
    .setExpirationTime(`${REPORT_LIFETIME}s`)
    .encrypt(key);

  const token = await seal(page);
  if (token.length <= 3800) return token;
  // Bound cookie size even for escaped or multi-byte text from the page.
  const shorten = (text: string) => text.length > 50 ? text.slice(0, 49) + "…" : text;
  return seal({
    ...page,
    canonical: shorten(page.canonical),
    signals: {
      title: shorten(page.signals.title), heading: shorten(page.signals.heading),
      description: shorten(page.signals.description), schema: shorten(page.signals.schema)
    }
  });
}

export async function openReport(token: string, key: Uint8Array) {
  try {
    const { payload } = await jwtDecrypt<{ page: Snapshot }>(token, key, {
      audience: "homepage-report", keyManagementAlgorithms: ["dir"], contentEncryptionAlgorithms: ["A256GCM"]
    });
    return payload.page;
  } catch {
    return null;
  }
}
