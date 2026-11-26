import { z } from "zod";

const requiredString = (fieldName: string) => z.string({ error: `${fieldName} is required` }).trim().min(1, { message: `${fieldName} is required` });

export const activitySchema = z.object({
  title: requiredString("Title").max(100, "Title must not exceed 100 characters"),
  description: requiredString("Description"),
  category: requiredString("Category"),
  date: z
    .date({ error: "Enter a valid date and time" })
    .nullable()
    .transform((date, ctx) => {
      if (date === null) {
        ctx.addIssue({ code: "custom", message: "Date is required" });
        return z.NEVER;
      }
      if (date.getTime() <= Date.now()) {
        ctx.addIssue({ code: "custom", message: "Date must be in the future" });
        return z.NEVER;
      }
      return date;
    }),
  location: z.union([
    z.string(),
    z.object({ venue: z.string(), city: z.string(), latitude: z.number(), longitude: z.number() }),
  ], { error: "Choose a location from the suggestions" }).transform((location, ctx) => {
    if (typeof location === "string" || !location.venue.trim() || !location.city.trim() ||
        Math.abs(location.latitude) > 90 || Math.abs(location.longitude) > 180) {
      ctx.addIssue({ code: "custom", message: "Choose a location with a city or locality" });
      return z.NEVER;
    }
    return location;
  }),
});

export type ActivitySchema = z.infer<typeof activitySchema>;
export type ActivityFormValues = z.input<typeof activitySchema>;
