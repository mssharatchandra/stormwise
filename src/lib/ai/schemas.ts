import { z } from "zod";

/**
 * Contracts for Gemini output. The model is asked for JSON matching these
 * shapes and every response is Zod-validated before it reaches the UI —
 * a malformed model response becomes a typed 502, never a broken screen.
 */

export const PlanActionSchema = z.object({
  title: z.string().min(1),
  detail: z.string().min(1),
  priority: z.enum(["critical", "important", "good-to-have"]),
  /** When to do it relative to the event. */
  window: z.enum(["now", "next-24h", "next-72h", "during-event", "after-event"]),
});
export type PlanAction = z.infer<typeof PlanActionSchema>;

export const PreparednessPlanSchema = z.object({
  headline: z.string().min(1),
  summary: z.string().min(1),
  actions: z.array(PlanActionSchema).min(3).max(15),
  /** Household-specific callouts (children, elderly, pets, medical, vehicle). */
  householdNotes: z.array(z.string()).max(8),
  commuteAdvice: z.string().min(1),
});
export type PreparednessPlan = z.infer<typeof PreparednessPlanSchema>;

export const ChecklistItemSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  category: z.enum(["water-food", "power-light", "documents", "medical", "home", "vehicle", "family"]),
  whyItMatters: z.string().min(1),
});
export type ChecklistItem = z.infer<typeof ChecklistItemSchema>;

export const EmergencyChecklistSchema = z.object({
  items: z.array(ChecklistItemSchema).min(6).max(24),
});
export type EmergencyChecklist = z.infer<typeof EmergencyChecklistSchema>;

export const ChatReplySchema = z.object({
  reply: z.string().min(1),
});
export type ChatReply = z.infer<typeof ChatReplySchema>;
