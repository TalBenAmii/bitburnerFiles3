

/** @param {NS} ns */
export async function main(ns) {
  let target;

  if (ns.args.length < 1) {
    ns.tprint("error, usage: <target>")
    return;
  }
  target = ns.args[0];

  const moneyThresh = ns.getServerMaxMoney(target);
  const securityThresh = ns.getServerMinSecurityLevel(target);
  console.log(`min securityThresh: ${securityThresh}`);
  console.log(`max moneyThresh: ${moneyThresh/10**9}`);

  while (true) {
    console.log(`curr_security: ${ns.getServerSecurityLevel(target)}`);
    console.log(`curr_money: ${ns.getServerMoneyAvailable(target)/10**9}`);
    if (ns.getServerSecurityLevel(target) > securityThresh) {
      // If the server's security level is above our threshold, weaken it
      await ns.weaken(target);
    } else if (ns.getServerMoneyAvailable(target) < moneyThresh) {
      // If the server's money is less than our threshold, grow it
      await ns.grow(target);
    } else {
      // Otherwise, hack it
      await ns.hack(target);
    }
  }
}