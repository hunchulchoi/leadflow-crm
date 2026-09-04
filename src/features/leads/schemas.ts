import { z } from "zod";

const optionalText = z.string().trim().min(1).max(120).optional();

export const createLeadSchema = z.object({
  customerName: z.string().trim().min(1, "고객명을 입력해 주세요.").max(80),
  phone: z.string().trim().min(8, "전화번호를 입력해 주세요.").max(30),
  email: z.string().trim().email("이메일 형식이 올바르지 않습니다.").max(254).optional(),
  vehicle: z.object({
    carModel: z.string().trim().min(1, "문의 차량을 입력해 주세요.").max(120),
    trim: optionalText,
    rentalType: optionalText,
    preferredTerm: z.number().int().min(1).max(120).optional(),
  }),
  source: z.object({
    media: z.string().trim().min(1, "광고매체를 선택해 주세요.").max(80),
    campaign: optionalText,
    creative: optionalText,
    externalId: z.string().trim().min(1).max(160).optional(),
  }),
});

export type CreateLeadInput = z.infer<typeof createLeadSchema>;
