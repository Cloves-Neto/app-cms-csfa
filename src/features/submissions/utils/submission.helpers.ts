import type { ExtraDataParsed } from "../types/submission.types";

export function parseExtra(extraData?: ExtraDataParsed | string | null): ExtraDataParsed {
  if (!extraData) return {};
  if (typeof extraData === "object") return extraData;
  try {
    return JSON.parse(extraData);
  } catch {
    return {};
  }
}

export function getCleanPhone(phone: string): string {
  return phone.replace(/\D/g, "");
}

export function getWhatsAppLink(phone: string, name: string): string {
  const clean = getCleanPhone(phone);
  const text = encodeURIComponent(
    `Olá ${name}, tudo bem? Sou da equipe de atendimento do Colégio São Francisco de Assis (CSFA).`
  );
  return `https://wa.me/55${clean}?text=${text}`;
}
