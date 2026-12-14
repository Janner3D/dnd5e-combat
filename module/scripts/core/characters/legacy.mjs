/** Rules shared by the 2014 character adapters. */
export function divineSmiteDice(level, extra=false) {
  return (Math.min(5, level + 1) + Number(extra)) + "d8";
}

export function rerollWeaponOnesAndTwos(formula) {
  return String(formula).replace(/\b\d*d\d+(?:[a-z]+\d*)*/gi, term => /r/i.test(term) ? term : term + "r<3");
}

/** Damage is already post-resistance. A ward and temporary HP are deducted once. */
export function beastOverflow({ hp, temp=0, amount, absorbed=0, remaining=0 }) {
  // A ward that holds the beast at 1 HP leaves nothing to carry into a subsequent manual HP edit.
  return Number.isFinite(amount) && (hp > 0) && (remaining === 0) ? Math.max(0, amount - absorbed - temp - hp) : 0;
}

/** dnd5e returns TokenDocument for unlinked reverts and Actor for linked reverts. */
export function revertedActor(result) {
  return result?.documentName === "Token" ? result.actor ?? null : result ?? null;
}

/** A ward can absorb an entire hit. Temporary HP still count as damage taken. */
export function rageDamageTaken(amount, absorbed=0) {
  return Number.isFinite(amount) && (amount > Math.max(0, absorbed));
}

/** The 2014 save begins at DC 10 and increases by 5 each time it is used before a rest. */
export function relentlessDC(spent=0, configured=10) {
  return Math.max(10 + 5 * Math.max(0, Number(spent) || 0), Number(configured) || 10);
}

/** Surprise ends when the target completes its first turn. */
export function assassinCritical(statuses, actor) {
  return Array.from(statuses ?? []).includes("surprised")
    && Array.from(actor?.items ?? []).some(i => (i.system?.identifier ?? i.identifier) === "assassinate");
}

/** One other creature at the spent slot level. Extra targets must never come from virtual upcasting. */
export function canTwin({ count, range, affects, area=false, projectiles=false }) {
  return (count === 1) && !!range && (range !== "self") && !area && !projectiles
    && ["ally", "enemy", "creature", "willing"].includes(affects);
}

export function twinCost(level) {
  return Math.max(1, Number(level) || 0);
}

/** Apply a spell-only resistance once, retaining native rounding before vulnerability. */
export function wardSpellParts(damages, ignore={}) {
  if ( (ignore === true) || (ignore?.resistance === true) || !Number.isFinite(damages?.amount) ) return;
  for ( const d of damages ) {
    if ( !(d.value > 0) || ["healing", "temphp", "maximum"].includes(d.type) || ignore?.resistance?.has?.(d.type) ) continue;
    const active = d.active ??= {};
    const traits = [active, active.type, active.all, ...Object.values(active.special ?? {})];
    if ( traits.some(t => t?.resistance) ) continue;
    const multiplier = traits.some(t => t?.vulnerability) ? 2 : 1;
    const reduced = Math.floor(d.value / (2 * multiplier)) * multiplier;
    damages.amount -= d.value - reduced;
    d.value = reduced;
    active.multiplier = (active.multiplier ?? 1) / 2;
    (active.type ??= {}).resistance = true;
  }
}

/** A fiend also travels, but takes no damage from returning. */
export function hurlDamage(type) {
  return type === "fiend" ? null : "10d10";
}

/** Suspend standalone conditions without deleting them, touching unrelated statuses, or reviving disabled effects. */
export function mindlessChanges(effects, active, namespace) {
  const changes = [];
  for ( const effect of effects ) {
    const held = effect.flags?.[namespace]?.mindlessSuspended;
    const statuses = Array.from(effect.statuses ?? []);
    if ( active && !effect.disabled && statuses.length && statuses.every(s => ["charmed", "frightened"].includes(s)) ) {
      changes.push({ _id: effect.id, disabled: true, ["flags." + namespace + ".mindlessSuspended"]: true });
    } else if ( !active && held ) {
      changes.push({ _id: effect.id, disabled: !!effect.duration?.expired, ["flags." + namespace + ".-=mindlessSuspended"]: null });
    }
  }
  return changes;
}
