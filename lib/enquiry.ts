import { services, whenOptions } from "./site";

export type Field = "business" | "contact";
export type EnquiryState = { status: "idle" | "sent" | "error"; message?: string; field?: Field };
export type Enquiry = { business: string; need: string; when: string; contact: string; like: string };

const needs: string[] = services.map((s) => s.need);

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

/** Cleans the form and returns either the enquiry or the first thing to fix. */
export function readEnquiry(data: FormData): { ok: true; enquiry: Enquiry } | { ok: false; state: EnquiryState } {
  const get = (k: string) => String(data.get(k) ?? "").replace(/\s+/g, " ").trim();
  const enquiry: Enquiry = { business: get("business"), need: get("need"), when: get("when"), contact: get("contact"), like: get("like") };
  const { business, need, when, contact, like } = enquiry;
  const fix = (message: string, field?: Field) => ({ ok: false as const, state: { status: "error" as const, message, field } });

  if (!business) return fix("Add your business name, or what you do.", "business");
  if (business.length > 80) return fix("Keep the business to a few words.", "business");
  if (!needs.includes(need) || !whenOptions.includes(when) || like.length > 60) return fix("Pick an option from each list, then send again.");
  if (!contact) return fix("Add an email or phone number so we can reply.", "contact");
  if (contact.length > 120) return fix("That email or phone number is too long.", "contact");
  if (isEmail(contact)) return { ok: true, enquiry };

  if (/^[+()\d\s./-]+$/.test(contact)) {
    const digits = contact.replace(/\D/g, "").length;
    return digits >= 7 && digits <= 15 ? { ok: true, enquiry } : fix("That phone number does not look complete.", "contact");
  }
  return fix(contact.includes("@") ? "That email does not look complete." : "That email is missing an @.", "contact");
}
