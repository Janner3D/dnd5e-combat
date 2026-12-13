/** Legacy Witch Bolt requires an initial hit and an action to sustain damage. */
export const TETHERS = Object.freeze({
  "witch-bolt": {
    ranges: { "dnd5eactivity000": { value: 30, units: "ft" } },
    tether: { attack: "dnd5eactivity000", activity: "ffuqn0xdclG9YAQt", range: { value: 30, units: "ft" } },
    usageLimits: { ffuqn0xdclG9YAQt: { cost: "action" } }
  }
});
