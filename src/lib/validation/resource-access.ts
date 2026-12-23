import { z } from "zod";

export const resourceAccessSchema = z.object({
  website: z.literal(""),
  name: z.string().trim().max(200).min(2, "Enter your name."),
  company: z.string().trim().max(200).min(2, "Enter your company."),
  workEmail: z.email("Enter a valid work email."),
  phone: z
    .string()
    .trim()
    .max(30)
    .refine(
      (value) =>
        !value ||
        (/^\+?[\d ().-]+$/.test(value) &&
          /^\d{7,15}$/.test(value.replace(/\D/g, ""))),
      "Enter a phone number with 7 to 15 digits.",
    )
    .optional(),
  country: z.string().trim().max(200).min(2, "Enter your country."),
  role: z.string().trim().max(200).min(2, "Select your role."),
  projectType: z.string().trim().max(200).min(2, "Select a project type."),
});

export type ResourceAccessInput = z.infer<typeof resourceAccessSchema>;
