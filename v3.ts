

const DELAY = 1000;

export async function main(ns: NS) {


  if (ns.args.length < 1) {
    throw "no target";
  }

  let target = String(ns.args[0]);

  for (let i = 0; i < 24; i += 3) {
    if(!ns.exec("v2_hackController.ts", "home", 1, ...[target, i]))
      throw "error running v2 script";
    await ns.sleep(10 * DELAY);
  }

}
