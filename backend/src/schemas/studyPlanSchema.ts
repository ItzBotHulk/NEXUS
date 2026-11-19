import { z } from "zod";

export const PlanItemImportSchema = z.object({
  stableId: z.string().optional(),
  type: z.enum([
    "READING",
    "VIDEO_LINK",
    "ARTICLE_LINK",
    "PROBLEM",
    "QUIZ",
    "TASK",
    "CHECKPOINT",
  ]),
  title: z.string().min(3).max(140),
  estimatedMins: z.number().int().min(1).max(300).default(15),
  contentJson: z.string().optional(),
  url: z.string().url().optional(),
  problemSlug: z.string().optional(),
  checkpointRule: z.string().optional(),
}).refine(
  (data) => {
    if (data.type === "PROBLEM" && !data.problemSlug) return false;
    if ((data.type === "VIDEO_LINK" || data.type === "ARTICLE_LINK") && !data.url) return false;
    return true;
  },
  {
    message: "PROBLEM items require problemSlug; VIDEO/ARTICLE links require a valid url",
  }
);

export const PlanStageImportSchema = z.object({
  title: z.string().min(3).max(120),
  description: z.string().max(400).optional(),
  order: z.number().int().min(0).optional(),
  prereqStageId: z.string().optional(),
  items: z.array(PlanItemImportSchema).min(1, "A stage must contain at least 1 item"),
});

export const StudyPlanImportSchema = z.object({
  title: z.string().min(3).max(120),
  slug: z.string().regex(/^[a-z0-9-]+$/, "Slug must contain only lowercase letters, numbers, and hyphens"),
  shortDesc: z.string().min(10).max(400),
  goal: z.enum([
    "PLACEMENT_PREP",
    "DSA_CORE",
    "COMPETITIVE_PROGRAMMING",
    "SYSTEM_DESIGN",
  ]),
  level: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]),
  estimatedHours: z.number().int().min(1).max(500),
  coverIcon: z.string().default("BookOpen"),
  tags: z.array(z.string().min(1)).min(1, "Plan must have at least 1 tag"),
  stages: z.array(PlanStageImportSchema).min(1, "Plan must have at least 1 stage"),
});

export type StudyPlanImport = z.infer<typeof StudyPlanImportSchema>;
export type PlanStageImport = z.infer<typeof PlanStageImportSchema>;
export type PlanItemImport = z.infer<typeof PlanItemImportSchema>;
