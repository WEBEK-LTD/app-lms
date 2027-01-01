import type { Collection } from "../types";
import { blocks } from "./your-studio-blocks";
import { designs, owned } from "./your-studio-designs";
import { draftMark, steps } from "./your-studio-draft";
import { fonts, pictures } from "./your-studio-files";
import { importing } from "./your-studio-import";
import { parts } from "./your-studio-lists";
import { look, pages, tabs } from "./your-studio-pages";
import { custom, customOrder, project } from "./your-studio-project";
import { alerts, menu, screens } from "./your-studio-screens";
import { versions } from "./your-studio-versions";

/** 326 A Studio project's screens and designs, in Yallapp Business. */
export const YOUR_STUDIO: readonly Collection[] = [project, custom, customOrder, pages, blocks, parts, tabs, look, fonts, pictures, screens, menu, alerts, designs, owned, importing, versions, steps].map((x) => ({ ...x, mark: draftMark }));
