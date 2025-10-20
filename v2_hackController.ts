
const batchWeakenFile = "weaken.ts";
const batchGrowFile = "grow.ts";
const batchHackFile = "hack.ts";

const DELAY = 1000;

export async function main(ns: NS) {

  if (ns.args.length < 1) {
    throw "no target";
  }
  let target = String(ns.args[0]);
  if (ns.args.length < 2) {
    throw "index";
  }
  let i = Number(ns.args[1]);
  let servers: string[] = ns.getPurchasedServers();

  let file = batchWeakenFile;

  let server = servers[i++];
  let threadAmount = Math.floor(ns.getServerMaxRam(server) / ns.getScriptRam(file, server));
  if (!ns.getScriptRam(file, server)) {
    throw "file doesnt exist";
  }

  if (threadAmount == 0
    || !ns.exec(file
      , server
      , threadAmount
      , target)) {
    throw file + " error";
  };


  let timeRange = ns.getWeakenTime(target) - ns.getGrowTime(target)
  if (timeRange < 0) {
    throw "time range error";
  }
  await ns.sleep(timeRange + DELAY);

  file = batchGrowFile;

  server = servers[i++];
  threadAmount = Math.floor(ns.getServerMaxRam(server) / ns.getScriptRam(file, server));

  if (!ns.getScriptRam(file, server)) {
    throw "file doesnt exist";
  }
  if (threadAmount == 0
    || !ns.exec(file
      , server
      , threadAmount
      , target)) {
    throw file + " error";
  };


  timeRange = ns.getGrowTime(target) - ns.getHackTime(target)
  if (timeRange < 0) {
    throw "time range error";
  }
  await ns.sleep(timeRange + DELAY);

  file = batchHackFile;

  server = servers[i];
  threadAmount = Math.floor(ns.getServerMaxRam(server) / ns.getScriptRam(file, server));

  if (!ns.getScriptRam(file, server)) {
    throw "file doesnt exist";
  }
  if (threadAmount == 0
    || !ns.exec(file
      , server
      , threadAmount
      , target)) {
    throw file + " error";
  };
  
}

