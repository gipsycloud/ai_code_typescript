import { z } from "zod";

export const orderItemIdSchema = z.object({ orderItemId: z.string().min(1) });

