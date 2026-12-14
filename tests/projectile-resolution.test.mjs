import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RESOLUTION_VERSION as v } from "../module/scripts/core/engine/action.mjs";
import { markProjectileRoll, notifyResolution, settledResolution } from "../module/scripts/adapter/engine/messages.mjs";

describe("projectile settlement", () => {
  let card;
  beforeEach(() => {
    vi.useFakeTimers();
    card = { id: "card", getFlag: () => ({ v, step: "awaitingRolls" }) };
    vi.stubGlobal("game", { messages: new Map([[card.id, card]]) });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("wakes the author early but leaves the GM blocked until damage is complete", async () => {
    const author = settledResolution(card.id, { allowRoll: true });
    const gm = settledResolution(card.id);
    markProjectileRoll(card);
    expect((await author).step).toBe("awaitingRolls");
    expect(vi.getTimerCount()).toBe(2);
    notifyResolution(card, { v, step: "done" });
    expect((await gm).step).toBe("done");
    expect(vi.getTimerCount()).toBe(0);
  });

  it("observes an attack carried on another card and ignores unrelated updates", async () => {
    const waiting = settledResolution(card.id);
    notifyResolution({ id: "other" }, { v, step: "done" });
    notifyResolution({ id: "attack" }, { v, step: "missed", origin: card.id });
    expect((await waiting).step).toBe("missed");
    expect(vi.getTimerCount()).toBe(0);
  });

  it("recovers a missed update and releases timed out waits", async () => {
    const waiting = settledResolution(card.id);
    const missing = settledResolution("missing", { timeout: 450 });
    card.getFlag = () => ({ v, step: "undone" });
    await vi.advanceTimersByTimeAsync(450);
    expect((await waiting).step).toBe("undone");
    expect(await missing).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
  });
});
