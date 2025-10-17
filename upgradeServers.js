
/** @param {NS} ns */
export async function main(ns) {
    const servers = ns.getPurchasedServers();
    const ram = 1024;
    let i = 0;
    // ns.tprint(ns.getPurchasedServerCost(ram)/10**9);
    while (i < servers.length) {
        if (ns.getServerMoneyAvailable("home") > ns.getPurchasedServerUpgradeCost(servers[i],ram)) {
            ns.upgradePurchasedServer(servers[i],ram);
            ++i;
        }
        await ns.sleep(1000);
    }
}