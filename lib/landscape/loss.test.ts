import { describe, expect, it } from "vitest";
import { HERO_START_DEG, L, descend } from "./loss";

// The home page's camera follows this run, so it has to end in the deepest
// valley rather than a shallower one.
describe("loss landscape run", () => {
  it("sends the run into the deepest valley", () => {
    const end = descend(HERO_START_DEG).at(-1)!;
    expect(L(end[0], end[1])).toBeLessThan(-0.8);
  });
});
