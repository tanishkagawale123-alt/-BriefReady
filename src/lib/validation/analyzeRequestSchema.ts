import { z } from "zod";
import { MAX_REQUEST_LENGTH, MIN_REQUEST_LENGTH } from "@/lib/constants";

export const analyzeRequestSchema = z
  .object({
    requestText: z
      .string({ required_error: "Client request text is required." })
      .refine(
        (val) => val.trim().length >= MIN_REQUEST_LENGTH,
        `Please enter a client request of at least ${MIN_REQUEST_LENGTH} characters.`
      )
      .refine(
        (val) => val.length <= MAX_REQUEST_LENGTH,
        `Client request must not exceed ${MAX_REQUEST_LENGTH.toLocaleString()} characters.`
      ),
  })
  .strict();

export type ValidatedAnalyzeRequest = z.infer<typeof analyzeRequestSchema>;
