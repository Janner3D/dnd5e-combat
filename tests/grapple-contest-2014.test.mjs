import { afterEach, describe, expect, it, vi } from "vitest";
import { open, advance } from "../module/scripts/core/engine/action.mjs";
import { RESOLUTION_BASE } from "./helpers.mjs";
import { requestGrappleContests } from "../module/scripts/runtime/attack/grapple-contest.mjs";
import { targetRoll } from "../module/scripts/runtime/rolls/contest.mjs";
import { askChoice } from "../module/scripts/adapter/engine/choices.mjs";

vi.mock("../module/scripts/adapter/engine/choices.mjs", () => ({ askChoice: vi.fn() }));
vi.mock("../module/scripts/adapter/rolls/contest.mjs", () => ({ announceContest: async () => ({ id: "m" }) }));
vi.mock("../module/scripts/runtime/rolls/contest.mjs", () => ({ targetRoll: vi.fn() }));
vi.mock("../module/scripts/adapter/attack/grapple.mjs", () => ({ sizeRankOf: actor => actor.rank }));
vi.mock("../module/scripts/runtime/shared.mjs", () => ({ loc: s => s }));

afterEach(() => { vi.unstubAllGlobals(); vi.resetAllMocks(); });

const targets = [{ token: "T", actor: "B" }];
const activity = { actor: { uuid: "A", rank: 2 }, item: { name: "Shove" } };
const setup = (rank=3, statuses=[]) => {
  const defender = { uuid: "B", rank, statuses: new Set(statuses), system: { skills: { acr: { total: 6 }, ath: { total: 0 } } } };
  vi.stubGlobal("fromUuid", async () => ({ actor: defender }));
  vi.stubGlobal("ui", { notifications: { warn: vi.fn() } });
  vi.stubGlobal("CONFIG", { DND5E: { skills: {} } });
  return defender;
};
describe("2014 grapple and shove", () => {
  it.each([[10, 10, false], [14, 12, true], [14, 15, false]])("uses opposed rolls %i versus %i without a saving throw", async (attack, defense, won) => {
    const defender = setup();
    targetRoll.mockResolvedValueOnce({ skill: "ath", total: attack }).mockResolvedValueOnce({ skill: "acr", total: defense });
    const [event] = await requestGrappleContests(activity, targets, { auto: "none" });
    expect(targetRoll).toHaveBeenCalledWith(activity.actor, ["ath"]);
    expect(targetRoll).toHaveBeenCalledWith(defender, ["acr"]);
    expect(event.contest.won).toBe(won);
    const plan = { save: { contest: true, ability: "str", dc: 99 }, effects: [{ id: "prone", when: "failedSave" }] };
    const { resolution } = open({ ...RESOLUTION_BASE, plan, targets });
    expect(advance(resolution, { ...event, contest: undefined }).resolution).toBe(resolution);
    const step = advance(resolution, event);
    expect(step.resolution.targets[0].save.success).toBe(!won);
    expect(step.commands.some(c => c.type === "window")).toBe(false);
    expect(step.commands.find(c => c.type === "apply").entries[0].effects.length).toBe(won ? 1 : 0);
  });
  it("lets the defender select Athletics despite a better Acrobatics bonus", async () => {
    const defender = setup();
    askChoice.mockResolvedValue({ id: "ath" });
    targetRoll.mockResolvedValue({ skill: "ath", total: 10 });
    await requestGrappleContests(activity, targets);
    expect(targetRoll).toHaveBeenCalledWith(defender, ["ath"]);
  });
  it.each([[4, false], [3, true]])("checks size %i before automatic wins against incapacitated defenders", async (rank, won) => {
    setup(rank, ["incapacitated"]);
    const [event] = await requestGrappleContests(activity, targets);
    expect(event.contest.won).toBe(won);
    expect(targetRoll).not.toHaveBeenCalled();
  });
});
