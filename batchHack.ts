
const BATCH_DELAY = 250;

let BATCHES: number;

function getServerThreads(ns: NS, server: string) {
  let ramPerThread = ns.getScriptRam("grow.ts");
  return Math.floor((ns.getServerMaxRam(server) - ns.getServerUsedRam(server)) / ramPerThread);
}

function getTotalThreads(ns: NS, servers: string[]) {
  let ram = 0;
  servers.forEach(server => {
    ram += getServerThreads(ns, server);
  });
  return Math.floor(ram / BATCHES);
}

let target: string = "";

export async function main(ns: NS) {

  if (ns.args.length < 1) {
    throw "no target";
  }
  target = String(ns.args[0]);
  const flags = ns.flags([['b', 1]]);
  BATCHES = Number(flags.b);


  let weakenDec = ns.weakenAnalyze(1);
  //threads to dec grow by one thread
  let threadsDecGrow = ns.growthAnalyzeSecurity(1) / weakenDec;
  // ns.growthAnalyze()
  let threadsDecHack = ns.hackAnalyzeSecurity(1) / weakenDec;
  let threadsBothDec = threadsDecGrow + threadsDecHack;
  ns.tprint([weakenDec, ns.growthAnalyzeSecurity(1), ns.hackAnalyzeSecurity(1)]);
  ns.tprint([threadsDecGrow, threadsDecHack]);

  let servers: string[] = [];
  dfs(ns,servers,"","home");

  let totalThreads = getTotalThreads(ns, servers);
  ns.tprint(totalThreads);

  let threads = totalThreads + totalThreads * threadsBothDec;

  let threadsWeaken = Math.floor(threadsBothDec * threads)

  let bothThreads = totalThreads - threadsWeaken;

  let threadsGrow = Math.floor((threadsDecGrow / threadsBothDec) * bothThreads);

  let threadsHack = Math.floor((threadsDecHack / threadsBothDec) * bothThreads);

  ns.tprint([threadsWeaken, threadsGrow, threadsHack, totalThreads, threadsWeaken + threadsGrow + threadsHack]);

  //-----------------------------------------------------------------------------------

  ns.tprint(`running: ${BATCHES} batches with ${servers.length} servers`);
  ns.tprint(servers);

  ns.tprint("target prep:");
  if (ns.getServerSecurityLevel(target) != ns.getServerMinSecurityLevel(target)
    || ns.getServerMoneyAvailable(target) != ns.getServerMaxMoney(target)) {
    for (let i = 0; i < BATCHES; ++i) {
      ns.exec("batchLaunch.ts", "home", 1, ...[target, threadsWeaken, threadsGrow, threadsHack, false])
      await ns.sleep(BATCH_DELAY);
    }

  }

  while (ns.getServerSecurityLevel(target) != ns.getServerMinSecurityLevel(target)
    || ns.getServerMoneyAvailable(target) != ns.getServerMaxMoney(target)) {
    await ns.sleep(10000);
  }
  ns.tprint("finished");
  servers.forEach(server => {
    ns.killall(server, true);
  })
  ns.scriptKill("batchLaunch.ts", "home");
  await ns.sleep(10000);

  ns.tprint("target hack:");

  for (let i = 0; i < BATCHES; ++i) {
    ns.exec("batchLaunch.ts", "home", 1, ...[target, threadsWeaken, threadsGrow, threadsHack, true])
    await ns.sleep(BATCH_DELAY);

  }
}

function dfs(ns: NS, servers: string[], parent: string, curr: string) {
  if (ns.hasRootAccess(curr)) servers.push(curr);
  ns.scan(curr).forEach((child: string) => {
    if (parent == child) return;
    dfs(ns, servers, curr, child);
  });
}