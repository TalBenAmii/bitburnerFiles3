
/** @param {NS} ns */
export async function main(ns) {

  let servers = ns.getPurchasedServers();
  let ram = 1024;

  // ns.tprint(ns.getPurchasedServerCost(ram)/10**9);
  ns.tprint("buying servers:")
  for (let i = servers.length; i < ns.getPurchasedServerLimit();) {
    if (ns.getPurchasedServerCost(ram) < ns.getServerMoneyAvailable("home")) {
      ns.purchaseServer("server-" + i, ram);
      ns.tprint("bought server-" + i);
      ++i;
    }

    await ns.sleep(100);
  }
  ns.tprint("upgrading servers:")
  let upgradedCount = 0;
  while (true) {

    for (const server of servers) {
      if (ns.getPurchasedServerUpgradeCost(server, ram) < ns.getServerMoneyAvailable("home")) {
        ns.upgradePurchasedServer(server, ram);
        ns.tprint(`upgraded ${server} to ${ram}GB ram`);
        ++upgradedCount;
      }
      await ns.sleep(100);
    }
    if (upgradedCount != servers.length) {
      ns.tprint(`no enough money to upgrade a server to ${ram}GB\nServers:${servers}`);
      await ns.sleep(20000);
    }
    else {
      ns.tprint(`all servers been upgraded to ${ram}GB\nServers:${servers}`);
      upgradedCount = 0;
      if (ram < 2 ** 20) ram *= 2;
    }
  }

}