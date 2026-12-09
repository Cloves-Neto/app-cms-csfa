/**
 * Catálogo canônico de segmentos e séries da Lista de Materiais.
 * Os valores coincidem com a API e com a estrutura de pastas de upload:
 * material/{segment}/{grade}/arquivo.pdf
 */

export interface MaterialGradeOption {
  value: string;
  label: string;
}

export interface MaterialSegmentOption {
  value: string;
  label: string;
  grades: MaterialGradeOption[];
}

export const MATERIAL_SEGMENTS: MaterialSegmentOption[] = [
  {
    value: "educacao-infantil",
    label: "Educação Infantil",
    grades: [
      { value: "bercario", label: "Berçário" },
      { value: "maternal-1", label: "Maternal I" },
      { value: "maternal-2", label: "Maternal II" },
      { value: "jardim-1", label: "Jardim I" },
      { value: "jardim-2", label: "Jardim II" },
    ],
  },
  {
    value: "anos-iniciais",
    label: "Ensino Fundamental — Anos Iniciais",
    grades: [
      { value: "1-ano", label: "1º Ano" },
      { value: "2-ano", label: "2º Ano" },
      { value: "3-ano", label: "3º Ano" },
      { value: "4-ano", label: "4º Ano" },
      { value: "5-ano", label: "5º Ano" },
    ],
  },
  {
    value: "anos-finais",
    label: "Ensino Fundamental — Anos Finais",
    grades: [
      { value: "6-ano", label: "6º Ano" },
      { value: "7-ano", label: "7º Ano" },
      { value: "8-ano", label: "8º Ano" },
      { value: "9-ano", label: "9º Ano" },
    ],
  },
  {
    value: "ensino-medio",
    label: "Ensino Médio",
    grades: [
      { value: "1-serie", label: "1ª Série" },
      { value: "2-serie", label: "2ª Série" },
      { value: "3-serie", label: "3ª Série" },
    ],
  },
];

const LEGACY_SEGMENT_LABELS: Record<string, string> = {
  EDUCACAO_INFANTIL: "Educação Infantil",
  FUNDAMENTAL_1: "Ensino Fundamental — Anos Iniciais",
  FUNDAMENTAL_2: "Ensino Fundamental — Anos Finais",
  ENSINO_FUNDAMENTAL_I: "Ensino Fundamental — Anos Iniciais",
  ENSINO_FUNDAMENTAL_II: "Ensino Fundamental — Anos Finais",
  ENSINO_MEDIO: "Ensino Médio",
};

export function getGradesBySegment(segment: string): MaterialGradeOption[] {
  return MATERIAL_SEGMENTS.find((item) => item.value === segment)?.grades ?? [];
}

export function getSegmentLabel(segment: string): string {
  return (
    MATERIAL_SEGMENTS.find((item) => item.value === segment)?.label ??
    LEGACY_SEGMENT_LABELS[segment] ??
    segment.replace(/_/g, " ")
  );
}

export function getGradeLabel(segment: string, grade: string): string {
  return (
    getGradesBySegment(segment).find((item) => item.value === grade)?.label ??
    grade.replace(/-/g, " ")
  );
}

export function getUploadPathPreview(segment: string, grade: string): string {
  if (!segment || !grade) return "material/{segmento}/{serie}";
  return `material/${segment}/${grade}`;
}
