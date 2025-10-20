
const weakenFile = "weaken.ts";
const growFile = "grow.ts";
const hackFile = "hack.ts";

const DELAY = 100;


let target: string = "";

export async function main(ns: NS) {
  if (ns.args.length < 1) {
    throw "no target";
  }
  target = String(ns.args[0]);

  if (ns.args.length < 4) {
    throw "no threads info";
  }

  let threadsWeaken = Number(ns.args[1]), threadsGrow = Number(ns.args[2]), threadsHack = Number(ns.args[3]);

  if (ns.args.length < 5) {
    throw "no hack info";
  }

  let isHack = Boolean(ns.args[4]);

  //----------------------------------------------------------------


  let servers: string[] = [];
  dfs(ns, servers, "", "home");

  while (true) {
    if (isHack) {
      launchThreads(ns, threadsWeaken, weakenFile, servers);
      await ns.sleep(ns.getWeakenTime(target) - ns.getGrowTime(target) - DELAY);
      launchThreads(ns, threadsGrow, growFile, servers);
      await ns.sleep(ns.getGrowTime(target) - ns.getHackTime(target) - DELAY);
      launchThreads(ns, threadsHack, hackFile, servers);
      await ns.sleep(ns.getHackTime(target) + 2 * DELAY);
      await ns.sleep(DELAY);
    }
    else {
      launchThreads(ns, threadsWeaken, weakenFile, servers);
      await ns.sleep(ns.getWeakenTime(target) - ns.getGrowTime(target) - DELAY);
      launchThreads(ns, threadsGrow, growFile, servers);
      await ns.sleep(ns.getGrowTime(target) + DELAY);
      await ns.sleep(DELAY);

    }

  }

}


function launchThreads(ns: NS, threads: number, file: string, servers: string[]) {
  let totalUsed = 0;
  for (let server of servers) {
    let toDeploy = Math.min(getServerThreads(ns, server), threads);
    if (toDeploy == 0) continue;
    if (!ns.exec(file
      , server
      , toDeploy
      , target)) {
      throw file + " error";
    };
    threads -= toDeploy;
    ++totalUsed;
    if (threads == 0) continue;
  }
}


function getServerThreads(ns: NS, server: string) {
  let ramPerThread = ns.getScriptRam("grow.ts");
  return Math.floor((ns.getServerMaxRam(server) - ns.getServerUsedRam(server)) / ramPerThread);
}


function dfs(ns: NS, servers: string[], parent: string, curr: string) {
  if (ns.hasRootAccess(curr)) servers.push(curr);
  for (let child of ns.scan(curr)) {
    if (parent == child) continue;
    dfs(ns, servers, curr, child);
  }

}