
const hostName = "home";
const maxPortCount = 5, maxDepth = 50;
const penFile = "insane_pen.js";
const hackFile = "insane_hack.js";
const batchFile = "batch_hack.js";
const donateFile = "donate.js";
const grindxpFile = "grindxp.js";

let target;
let visited = [], failed = []

let richest, maxMoney = 0;

const funcs = ["pen", "hack", "batch", "donate", "grindxp"]

/** @param {NS} ns */
export async function main(ns) {
  visited = [], failed = [];


  // infect with updated files each run
  dfs(ns, hostName, maxDepth, infect, "");
  // ns.tprint("infect:\n")
  // printHackStats(ns);

  // open ports to all servers
  dfs(ns, hostName, maxDepth, openPorts, "");
  // ns.tprint("openPorts:\n")
  // printHackStats(ns);
  visited = [], failed = [];

  // get richest server
  dfs(ns, hostName, maxDepth, richestServer, "");
  printHackStats(ns);

  ns.tprint(`the richest boi: ${richest} with ${maxMoney / 10 ** 6}M  \$\$\$ :D`)

  if (ns.args.length < 1) {
    ns.tprint(`error, usage: <func_name> [hack: target]\nfuncs: ${funcs}`)
    return;
  }
  let success = true;
  switch (ns.args[0]) {
    case "pen":
      success = targetCase(ns, penFile, `penning`);
      break;

    case "hack":
      success = targetCase(ns, hackFile, `hacking`);
      break;

    case "batch":
      success = targetCase(ns, batchFile, `batching`);
      break;

    case "donate":
      success = noTargetCase(ns, donateFile, `donating some ram..`);
      break;

    case "grindxp":
      success = noTargetCase(ns, grindxpFile, `grinding hack xp :D`);
      break;

    default:
      ns.tprint(`func not found, funcs: ${funcs}`)
      return;

  }
  if (!success) return;
  ns.tprint(ns.args[0] + ":\n")
  printHackStats(ns);

}
/**  @param {NS} ns */
function printHackStats(ns) {
  // ns.tprint(`visited: ${visited}\nfailed: ${failed}\n-------------------------\n`);
  const access = visited.filter(item => !failed.includes(item));
  let nonPurchasedServers = [];
  access.forEach(server => {
    if (!ns.getServer(server).purchasedByPlayer) nonPurchasedServers.push(server);
  });

  ns.tprint(`\nNone purchased servers: ${nonPurchasedServers}, amount: ${nonPurchasedServers.length} servers!!!!!!!\n`);
  ns.tprint(`\nPurchased servers amount: ${access.length - nonPurchasedServers.length} servers!!!!!!!\n`);

  visited = [], failed = [];

}

/**  @param {NS} ns */
function dfs(ns, u, depth, func, file) {
  if (depth == 0) return;
  visited.push(u);
  func(ns, u, file);
  let neighbors = ns.scan(u);
  for (let i = 0; i < neighbors.length; i++) {
    let v = neighbors[i];
    if (visited.includes(v)) continue;
    dfs(ns, v, depth - 1, func, file);
  }
}


function activateHack(ns, u, file) {
  let threadAmount = Math.floor((ns.getServerMaxRam(u) - ns.getServerUsedRam(u)) / ns.getScriptRam(file));

  if (threadAmount == 0
    || !ns.exec(file
      , u
      , threadAmount
      , ...[target])) {
    failed.push(u)
  };
}


//-------------------------------------------------------------------

/**  @param {NS} ns */
function infect(ns, u, file) {

  if (!ns.scp(penFile, u) || !ns.scp(hackFile, u) || !ns.scp(batchFile, u)) {
    failed.push(u);
  }

}
/**  @param {NS} ns */
function richestServer(ns, u, file) {
  if (!ns.hasRootAccess(u)) {
    failed.push(u);
    return;
  }
  let currMoney = ns.getServerMaxMoney(u);
  if (currMoney > maxMoney) {
    maxMoney = currMoney;
    richest = u;
  }

}
/**  @param {NS} ns */
function openPorts(ns, u, file) {
  if ((maxPortCount < ns.getServerNumPortsRequired(u)
    || ns.getHackingLevel() < ns.getServerRequiredHackingLevel(u))) {
    failed.push(u);
    return;
  }

  if (ns.fileExists("BruteSSH.exe", "home")) ns.brutessh(u);

  if (ns.fileExists("FTPCrack.exe", "home")) ns.ftpcrack(u);

  if (ns.fileExists("relaySMTP.exe", "home")) ns.relaysmtp(u);

  if (ns.fileExists("HTTPWorm.exe", "home")) ns.httpworm(u);

  if (ns.fileExists("SQLInject.exe", "home")) ns.sqlinject(u);

  ns.nuke(u);

}

function noTargetCase(ns, file, msg) {
  dfs(ns, hostName, maxDepth, activateHack, file);
  ns.tprint(msg);
  return true;
}

function targetCase(ns, file, msg) {
  if (ns.args.length < 2) {
    ns.tprint(`error, usage: <func_name> <target>\nfuncs: ${funcs}`)
    return false;
  }
  target = ns.args[1];
  if (!ns.serverExists(target)) {
    ns.tprint(`server doesnt exist you punk`)
    return false;
  }
  dfs(ns, hostName, maxDepth, activateHack, file);
  ns.tprint(msg);
  return true;
}