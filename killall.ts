
let globalNS: NS;

export async function main(ns: NS) {
  let servers: string[] = [];

  globalNS = ns;

  dfs(servers, "", "home");
  servers.forEach(server => {
    globalNS.killall(server)
  })
}

function dfs(servers: string[], parent: string, curr: string) {
  if (globalNS.hasRootAccess(curr)) servers.push(curr);
  globalNS.scan(curr).forEach((child: string) => {
    if (parent == child) return;
    dfs(servers, curr, child);
  });
}