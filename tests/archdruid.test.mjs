import { it, expect } from "vitest";
import { DRUID } from "../module/scripts/content/druid.mjs";

it("does not impose initiative-based use recovery on unlimited Archdruid Wild Shape", () => {
  expect(DRUID.archdruid?.regainOnInitiative).toBeUndefined();
});
