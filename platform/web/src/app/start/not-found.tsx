import { DashboardNotFound } from "@/components/dashboard-not-found";
import { getClientContext } from "@/lib/auth/session";
import { pickerPath } from "@/lib/demo/picker";
import { PickerShell } from "./parts";

export { generateMetadata } from "./[...missing]/page";

/** 297.2 A page of choosing an app that isn't there (a demo we don't have, an old link), as the others look: /start has no layout to draw it in. */
export default async function NotFound() {
  const context = await getClientContext();
  return (
    <PickerShell step={1}>
      <DashboardNotFound home="/start" href={pickerPath({ adding: Boolean(context?.apps.length) })} />
    </PickerShell>
  );
}
