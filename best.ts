


export async function main(ns: NS) {

  ns.exec("tools.js","home");
  let servers: string[] = [];
  dfs(ns, servers, "", "home");

  let data = [];
  for (let server of servers) {
    if (ns.getServerMaxMoney(server) < 10 ** 1) continue;
    data.push({
      host: server, attractiveness: ns.getServerMaxMoney(server) / ns.getServerMinSecurityLevel(server), money: ns.getServerMaxMoney(server) / (10 ** 9)
      , weaken: ns.getWeakenTime(server) / (1000 * 60), grow: ns.getGrowTime(server) / (1000 * 60), hack: ns.getHackTime(server) / (1000 * 60)
    });
  }
  data = data.sort((a, b) => b.attractiveness - a.attractiveness);
  // console.log(data);
  for (let server of data) {
    // console.log(server.host);
    if (ns.isRunning("final.ts", "home", server.host)) continue;
    ns.exec("final.ts", "home", 1, server.host)
    await ns.sleep(5000);
  }
  ns.tprint(data.length)

}

function dfs(ns: NS, servers: string[], parent: string, curr: string) {
  if (ns.hasRootAccess(curr)) servers.push(curr);
  for (let child of ns.scan(curr)) {
    if (parent == child) continue;
    dfs(ns, servers, curr, child);
  }

}