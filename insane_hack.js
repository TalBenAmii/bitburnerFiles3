

/** @param {NS} ns */
export async function main(ns) {
  let target;

  if (ns.args.length < 1) {
    ns.tprint("error, usage: <target>")
    return;
  }
  target = ns.args[0];
  while (true) {
    await ns.hack(target);
  }
}