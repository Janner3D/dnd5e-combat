/** An interrupted GM query cannot authorize a planned movement. Never replay a stale path on reconnect. */
export async function opportunityDecision(gm, ask, stillCurrent) {
  if ( !gm ) return true; // Preserve games deliberately running without a GM.
  const valid = () => gm.active !== false && stillCurrent();
  if ( !valid() ) return false;
  let watch;
  const interrupted = new Promise(resolve => {
    watch = setInterval(() => { if ( !valid() ) resolve(false); }, 1000);
  });
  try {
    const answer = await Promise.race([ask(), interrupted]);
    return answer === true && valid();
  } finally {
    clearInterval(watch);
  }
}
