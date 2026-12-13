/** SRD 5.1 Sleep, resolved against current HP, excluding temporary HP. Stable order breaks ties. */
export function sleepDice(level) {
  return 5 + 2 * (Math.min(9, Math.max(1, Math.trunc(Number(level)) || 1)) - 1);
}

export function sleepers(candidates, total) {
  let remaining = Number(total);
  if ( !Number.isFinite(remaining) || remaining <= 0 ) return [];
  const result = [];
  const eligible = candidates.filter(c => !c.unconscious && !c.immune && Number.isFinite(c.hp) && c.hp > 0);
  for ( const creature of eligible.sort((a, b) => a.hp - b.hp) ) {
    if ( creature.hp > remaining ) break;
    remaining -= creature.hp;
    result.push(creature);
  }
  return result;
}
