


export async function main(ns: NS) {

  const weakenFile = "weaken.ts";
  const growFile = "grow.ts";
  const hackFile = "hack.ts";

  let batchDelay = 0;
  const THREAD_DELAY = 50;

  let target = "foodnstuff";
  let per = 1;

  if (ns.args.length < 1) ns.tprint(`no target, choosing ${target}`);
  else target = String(ns.args[0]);

  if (ns.args.length < 2) ns.tprint(`no per, choosing ${1}`);
  else per = Number(ns.args[1]);

  const S_MAX_MONEY = ns.getServerMaxMoney(target);
  const S_MIN_SEC_LEVEL = ns.getServerMinSecurityLevel(target);

  let servers = ns.getPurchasedServers().concat("home");

  // let weakenTime = ns.getWeakenTime() 
  let startHacking = false;


  let batchInfo: number[] = [], prevBatchInfo: number[] = [];
  while (true) {
    if (ns.getServerSecurityLevel(target) == S_MIN_SEC_LEVEL
      && ns.getServerMoneyAvailable(target) == S_MAX_MONEY) {
      batchInfo = calcBatchThreads(ns, servers, target, per);
      ns.tprint("hacking:");
      startHacking = true;
    }
    else {
      ns.tprint("penning:")
      batchInfo = calcPenThreads(ns, servers, target);
      if (startHacking) {
        throw `${target}: out of sync`;
      }
    }

    if (batchInfo[0] == 0 && batchInfo[1] == 0 && batchInfo[2] == 0 && batchInfo[3] == 0) {
      ns.tprint(`not enough ram for ${target}`);
      return;
    }

    if (!arraysEqual(batchInfo, prevBatchInfo)) {
      ns.tprint(`hack: ${batchInfo[0]} ,grow: ${batchInfo[1]}, weak1: ${batchInfo[2]}, weak2: ${batchInfo[3]}, total: ${batchInfo[4] / 1000}K/${batchInfo[5] / 1000}K`);
      ns.tprint(`total batches: ${batchInfo[6]}`);
      ns.tprint(`sec: + ${ns.getServerSecurityLevel(target) - S_MIN_SEC_LEVEL}, money: ${ns.getServerMoneyAvailable(target) / 10 ** 6}M/${S_MAX_MONEY / 10 ** 6}M`);
      ns.tprint(`weaken time: ${ns.getWeakenTime(target) / (1000 * 60)}, grow time: ${ns.getGrowTime(target) / (1000 * 60)}, hack time: ${ns.getHackTime(target) / (1000 * 60)}`);

    }
    prevBatchInfo = batchInfo.slice();
    
    for (let i = 0; i < batchInfo[6]; ++i) {

      if (ns.getServerSecurityLevel(target) == S_MIN_SEC_LEVEL
        && ns.getServerMoneyAvailable(target) == S_MAX_MONEY) {
        launchThreads(ns, servers, target, hackFile, batchInfo[0], batchDelay + ns.getWeakenTime(target) - ns.getHackTime(target) - THREAD_DELAY);
        launchThreads(ns, servers, target, weakenFile, batchInfo[2], batchDelay);
        launchThreads(ns, servers, target, growFile, batchInfo[1], batchDelay + ns.getWeakenTime(target) - ns.getGrowTime(target) + THREAD_DELAY);
        launchThreads(ns, servers, target, weakenFile, batchInfo[3], batchDelay + 2 * THREAD_DELAY);
        batchDelay += 4 * THREAD_DELAY;
      }
      else {
        launchThreads(ns, servers, target, weakenFile, batchInfo[2], batchDelay);
        launchThreads(ns, servers, target, growFile, batchInfo[1], batchDelay + ns.getWeakenTime(target) - ns.getGrowTime(target) + THREAD_DELAY);
        batchDelay += 3 * THREAD_DELAY;

      }

    }
    await ns.sleep(ns.getWeakenTime(target) + batchDelay);


    // await ns.sleep(batchDelay);
  }

}

function calcPenThreads(ns: NS, servers: string[], target: string) {

  const REDUCE_BATCHES = 1;

  let totalThreads = getTotalThreads(ns, servers);

  const S_MIN_SEC_LEVEL = ns.getServerMinSecurityLevel(target);
  let currentSecLevel = ns.getServerSecurityLevel(target);
  const S_MAX_MONEY = ns.getServerMaxMoney(target);
  let availableMoney = Math.max(1, ns.getServerMoneyAvailable(target));

  let g_sec = ns.growthAnalyzeSecurity(1);
  let w_sec = ns.weakenAnalyze(1);

  let g = ns.growthAnalyze(target, S_MAX_MONEY / availableMoney);
  let w1 = Math.max((currentSecLevel - S_MIN_SEC_LEVEL) / w_sec, (g * g_sec) / w_sec);


  g = Math.max(Math.floor(g) - 1, 0);
  w1 = Math.floor(w1) + 1;

  let usedThreads = g + w1

  if (usedThreads > totalThreads) {
    throw `${target}: pen not enough threads`;
  }

  let batches = Math.floor(totalThreads / (usedThreads * REDUCE_BATCHES));
  batches = Math.max(1, batches);

  g = Math.floor(g / batches);
  w1 = Math.floor(w1 / batches);

  g = Math.max(Math.floor(g) - 1, 0);
  w1 = Math.floor(w1) + 1;

  return [0, g, w1, 0, usedThreads, totalThreads, batches];
}

function calcBatchThreads(ns: NS, servers: string[], target: string, per: number) {

  const REDUCE_BATCHES = 1;

  let totalThreads = getTotalThreads(ns, servers);

  let h_sec = ns.hackAnalyzeSecurity(1);
  let g_sec = ns.growthAnalyzeSecurity(1);
  let w_sec = ns.weakenAnalyze(1);

  let h_mon = ns.hackAnalyze(target);
  let h = per / h_mon;
  let g = ns.growthAnalyze(target, 1 / (1 - Math.min(0.99, h_mon * h)));
  let w1 = (h * h_sec) / w_sec;
  let w2 = (g * g_sec) / w_sec;

  h = Math.max(Math.floor(h) - 1, 0);
  g = Math.max(Math.floor(g) - 1, 0);
  w1 = Math.floor(w1) + 1;
  w2 = Math.floor(w2) + 1;

  let usedThreads = h + g + w1 + w2;


  if (usedThreads > totalThreads) {
    throw `${target}: hack not enough threads`;
  }

  let batches = Math.floor(totalThreads / (usedThreads * REDUCE_BATCHES));
  batches = Math.max(1, batches);

  h = Math.floor(h / batches);
  g = Math.floor(g / batches);
  w1 = Math.floor(w1 / batches);
  w2 = Math.floor(w2 / batches);

  h = Math.max(Math.floor(h) - 1, 0);
  g = Math.max(Math.floor(g) - 1, 0);
  w1 = Math.floor(w1) + 1;
  w2 = Math.floor(w2) + 1;

  return [h, g, w1, w2, usedThreads, totalThreads, batches];
}

function launchThreads(ns: NS, servers: string[], target: string, file: string, threadsLeft: number, delay: number) {
  let totalUsed = 0;
  for (let server of servers) {
    let toDeploy = Math.min(getServerThreads(ns, server), threadsLeft);
    if (toDeploy == 0) continue;
    if (!ns.exec(file
      , server
      , toDeploy
      , target, delay)) {
    throw `${target}: file ${file} failed to exec`;
    };
    threadsLeft -= toDeploy;
    ++totalUsed;
    if (threadsLeft == 0) return;
  }
}

function getTotalThreads(ns: NS, servers: string[]) {
  let ram = 0;
  for (let server of servers) {
    ram += getServerThreads(ns, server);
  }

  return Math.floor(ram);
}

function getServerThreads(ns: NS, server: string) {
  let ramPerThread = ns.getScriptRam("grow.ts");
  return Math.floor((ns.getServerMaxRam(server) - ns.getServerUsedRam(server)) / ramPerThread);
}


// function findBatchCount(ns: NS, batchInfo: number[]) {
//   let usedThreads = batchInfo[4], totalThreads = batchInfo[5];
//   let batches = Math.floor(totalThreads / (usedThreads * REDUCE_BATCHES));

// }

function arraysEqual(arr1: number[], arr2: number[]) {
  if (arr1.length !== arr2.length) {
    return false;
  }
  for (let i = 0; i < arr1.length; i++) {
    if (arr1[i] != arr2[i]) return false;
  }
  return true;
}

