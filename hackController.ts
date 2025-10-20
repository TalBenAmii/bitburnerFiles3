
const batchWeakenFile = "weaken.ts";
const batchGrowFile = "grow.ts";
const batchHackFile = "hack.ts";

let globalNS: NS;

export async function main(ns: NS) {
  let servers: string[] = [];
  let target: string = "";
  globalNS = ns;
  dfs(servers, "", "home");

  printServersInfo(servers);
  if (ns.args.length >= 1) {
    target = String(ns.args[0]);
  }
  // weakenServers = calcResourcesNeededWeaken(servers, target);

}

function dfs(servers: string[], parent: string, curr: string) {
  if (globalNS.hasRootAccess(curr)) servers.push(curr);
  globalNS.scan(curr).forEach((child: string) => {
    if (parent == child) return;
    dfs(servers, curr, child);
  });
}

function printServersInfo(servers: string[]) {
  servers.forEach(server => {
    globalNS.tprint(`${server} has ${globalNS.getServerUsedRam(server)}/${globalNS.getServerMaxRam(server)}GB ram
    with ${globalNS.getServer(server).cpuCores} cpu cores`);
  })
  globalNS.tprint(`Total: ${servers.length} servers`);
}

function calcResourcesNeededWeaken(serverNames: string[], target: string) {
  let weakenServers = [];

  let weakenDecBy = globalNS.getServerBaseSecurityLevel(target) - globalNS.getServerMinSecurityLevel(target);

  let weakenRamNeeded = 0;
  let totalEpoches = 0;
  while (weakenDecBy > 0) {
    for (let sName of serverNames) {
      let server = globalNS.getServer(sName);
      let freeRam = (server.maxRam - server.ramUsed);
      let threadCount = freeRam / globalNS.getScriptRam(batchWeakenFile, sName);
      if (!globalNS.getScriptRam(batchWeakenFile, sName)) {
        throw "file doesnt exist";
      }
      // globalNS.tprint(threadCount);
      if (threadCount > 0) {
        weakenRamNeeded += freeRam
        weakenDecBy -= globalNS.weakenAnalyze(threadCount, server.cpuCores);
        weakenServers.push(sName);
      }
      if (weakenDecBy <= 0) break;
    }
    ++totalEpoches;
  }
  globalNS.tprint(weakenRamNeeded + " " + totalEpoches);
  return weakenServers;
}


function calcResourcesNeededGrow(serverNames: string[], target: string) {
  let weakenServers = [];

  let weakenDecBy = globalNS.getServerBaseSecurityLevel(target) - globalNS.getServerMinSecurityLevel(target);

  let weakenRamNeeded = 0;
  let totalEpoches = 0;
  while (weakenDecBy > 0) {
    for (let sName of serverNames) {
      let server = globalNS.getServer(sName);
      let freeRam = (server.maxRam - server.ramUsed);
      let threadCount = freeRam / globalNS.getScriptRam(batchWeakenFile, sName);
      if (!globalNS.getScriptRam(batchWeakenFile, sName)) {
        throw "file doesnt exist";
      }
      // globalNS.tprint(threadCount);
      if (threadCount > 0) {
        weakenRamNeeded += freeRam
        weakenDecBy -= globalNS.growthAnalyze(threadCount, server.cpuCores);
        weakenServers.push(sName);
      }
      if (weakenDecBy <= 0) break;
    }
    ++totalEpoches;
  }
  globalNS.tprint(weakenRamNeeded + " " + totalEpoches);
  return weakenServers;
}

function calcResourcesNeededHack(serverNames: string[], target: string) {
  let weakenServers = [];

  let weakenDecBy = globalNS.getServerBaseSecurityLevel(target) - globalNS.getServerMinSecurityLevel(target);

  let weakenRamNeeded = 0;
  let totalEpoches = 0;
  while (weakenDecBy > 0) {
    for (let sName of serverNames) {
      let server = globalNS.getServer(sName);
      let freeRam = (server.maxRam - server.ramUsed);
      let threadCount = freeRam / globalNS.getScriptRam(batchWeakenFile, sName);
      if (!globalNS.getScriptRam(batchWeakenFile, sName)) {
        throw "file doesnt exist";
      }
      // globalNS.tprint(threadCount);
      if (threadCount > 0) {
        weakenRamNeeded += freeRam
        weakenDecBy -= globalNS.hackAnalyzeSecurity(threadCount, server.cpuCores);
        weakenServers.push(sName);
      }
      if (weakenDecBy <= 0) break;
    }
    ++totalEpoches;
  }
  globalNS.tprint(weakenRamNeeded + " " + totalEpoches);
  return weakenServers;
}

