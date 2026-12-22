import type { Request, Response } from "express";
import { z } from "zod";
import { autocompletePlaces } from "../services/geocodingService.js";

const autocompleteQuerySchema = z.object({
  input: z
    .string({ error: "Type an address to search." })
    .trim()
    .min(3, "Type at least 3 characters.")
    .max(100, "Keep the search under 100 characters."),
});

// GET /api/places/autocomplete?input=...
export const autocomplete = async (req: Request, res: Response) => {
  const parsed = autocompleteQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message ?? "Invalid search.",
    });
    return;
  }

  try {
    const suggestions = await autocompletePlaces(parsed.data.input);
    res.json({ suggestions });
  } catch (error) {
    console.error("Address Autocomplete Error: ", error);
    res.status(502).json({
      error: "Address search is unavailable right now. Please try again.",
    });
  }
};
