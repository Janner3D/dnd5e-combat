import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { opportunityDecision } from "../module/scripts/adapter/engine/opportunity-query.mjs";

describe("pending opportunity decisions", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    expect(vi.getTimerCount()).toBe(0);
    vi.useRealTimers();
  });

  it("allows only an explicit approval when there is a GM", async () => {
    const gm = { active: true };
    for ( const answer of [true, false, undefined, null] ) {
      expect(await opportunityDecision(gm, async () => answer, () => true)).toBe(answer === true);
    }
    const ask = vi.fn();
    expect(await opportunityDecision(null, ask, () => false)).toBe(true);
    expect(ask).not.toHaveBeenCalled();
  });

  it("stops promptly on GM disconnect and ignores delayed approval after reconnect", async () => {
    const gm = { active: true };
    const late = Promise.withResolvers();
    const pending = opportunityDecision(gm, () => late.promise, () => true);
    gm.active = false;
    await vi.advanceTimersByTimeAsync(1000);
    await expect(pending).resolves.toBe(false);
    gm.active = true;
    late.resolve(true);
    await expect(pending).resolves.toBe(false);
  });

  it("never approves the previous turn even when the query answers between checks", async () => {
    let turn = 1;
    const late = Promise.withResolvers();
    const pending = opportunityDecision({ active: true }, () => late.promise, () => turn === 1);
    turn++;
    late.resolve(true);
    await expect(pending).resolves.toBe(false);
  });

  it("releases the watcher on a rejected transport", async () => {
    await expect(opportunityDecision({ active: true }, () => Promise.reject(new Error("timeout")), () => true)).rejects.toThrow("timeout");
  });
});

import { registerReactions, resolveOpportunity } from "../module/scripts/runtime/engine/reactions.mjs";
import * as router from "../module/scripts/runtime/router.mjs";
import * as prompts from "../module/scripts/adapter/engine/reactions.mjs";
import * as turn from "../module/scripts/adapter/turn/turn.mjs";
import * as units from "../module/scripts/adapter/movement/units.mjs";
import * as content from "../module/scripts/adapter/content/content.mjs";
import * as shared from "../module/scripts/runtime/shared.mjs";
import { RESOLUTION_VERSION } from "../module/scripts/core/engine/action.mjs";

describe("delayed Sentinel in the executing GM's movement handler", () => {
  const handlers = new Map();
  const setFlag = vi.fn();
  const mover = { uuid: "mover", actor: { system: {} } };
  const reactor = { uuid: "guard", actor: { items: [{ type: "feat" }] } };
  const attack = { v: RESOLUTION_VERSION, origin: "usage", plan: { attack: true }, targets: [{ token: mover.uuid, hit: true }] };
  const send = step => handlers.get("updateChatMessage")({ getFlag: () => ({ ...attack, step }) });

  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("game", { users: { activeGM: { isSelf: true, id: "gm", active: true } }, messages: { contents: [] } });
    vi.stubGlobal("CONFIG", { queries: {} });
    vi.stubGlobal("fromUuid", async id => id === mover.uuid ? mover : reactor);
    vi.stubGlobal("fromUuidSync", () => ({ item: { type: "weapon" } }));
    vi.spyOn(router, "route").mockImplementation((name, fn) => handlers.set(name, fn));
    vi.spyOn(shared, "log").mockImplementation(() => {});
    vi.spyOn(turn, "currentTurnKey").mockReturnValue("combat.1.1");
    vi.spyOn(turn, "combatantFor").mockReturnValue({ setFlag });
    vi.spyOn(units, "readUnitFactors").mockReturnValue({});
    vi.spyOn(content, "contentOf").mockReturnValue({ entry: { haltOnReaction: true } });
    vi.spyOn(prompts, "reactiveStrikesOf").mockReturnValue({ options: [{ activity: "weapon" }] });
    vi.spyOn(prompts, "askReaction").mockResolvedValue({ message: "usage", used: "weapon" });
    registerReactions();
  });
  afterEach(() => {
    handlers.get("deleteCombat")?.();
    handlers.clear();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    setFlag.mockClear();
    vi.useRealTimers();
  });

  async function delayAttack() {
    const pending = resolveOpportunity(mover, [{ token: reactor.uuid, enters: true }]);
    await vi.advanceTimersByTimeAsync(21000);
    await expect(pending).resolves.toBe(false);
    expect(prompts.askReaction).toHaveBeenCalledTimes(1);
    expect(setFlag).not.toHaveBeenCalled();
  }

  it("stops the original path then applies one late halt despite multiple updates", async () => {
    await delayAttack();
    await send("awaitingReaction");
    expect(setFlag).not.toHaveBeenCalled();
    await send("awaitingRolls");
    await send("done");
    expect(setFlag).toHaveBeenCalledExactlyOnceWith("dnd5e-combat", "sentinelTurn", "combat.1.1");
  });

  it("discards a late miss and a previous turn's pending hit", async () => {
    await delayAttack();
    await send("missed");
    await send("done");
    expect(setFlag).not.toHaveBeenCalled();
    prompts.askReaction.mockClear();
    await delayAttack();
    turn.currentTurnKey.mockReturnValue("combat.1.2");
    await send("done");
    expect(setFlag).not.toHaveBeenCalled();
  });
});
