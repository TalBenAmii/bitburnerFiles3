

/** @param {NS} ns */
export async function main(ns) {
  let target;

  if (ns.args.length < 1) {
    ns.tprint("error, usage: <target>")
    return;
  }
  target = ns.args[0];

  while (true) {
    console.log(`curr_security: ${ns.getServerSecurityLevel(target)}`);
    console.log(`curr_money: ${ns.getServerMoneyAvailable(target)/10**9}`);
    await ns.weaken(target);
    await ns.weaken(target);
    await ns.grow(target);
    await ns.hack(target);
  }
}