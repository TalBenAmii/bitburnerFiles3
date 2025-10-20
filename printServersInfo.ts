
let globalNS: NS;

export async function main(ns: NS) {
let servers: string[] = [];
  globalNS = ns;
  dfs(servers, "", "home");

  printServersInfo(servers);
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