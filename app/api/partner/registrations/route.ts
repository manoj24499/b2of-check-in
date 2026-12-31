import { body, fail, ok } from "@/lib/http";
import { Refused, refusePartner, registrationSchema, saveRegistration } from "@/lib/partner";

export async function POST(req: Request) {
  const refused = await refusePartner(req);
  if (refused) return refused;
  const input = await body(req, registrationSchema);
  if (!input) return fail("The body is not a valid registration.", 400);
  try {
    await saveRegistration(input);
  } catch (error) {
    if (error instanceof Refused) return fail(error.message, error.status);
    // Two requests saving the same record at once: the second can simply be sent again.
    if ((error as { code?: string }).code === "P2002") return fail("That record was being saved. Please send it again.", 409);
    throw error;
  }
  return ok();
}
