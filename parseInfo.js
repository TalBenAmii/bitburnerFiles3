
const maxDepth = 50;
let visited=[],data = []

/**  @param {NS} ns */
function parse(ns, u) {
  if(visited.includes(u))console.log('error');
  let money = ns.getServerMaxMoney(u);
  if(money< 10**9 || !ns.hasRootAccess(u))return;
  data.push({host:u, money: ns.getServerMaxMoney(u)/(10**9)
  , weaken: ns.getWeakenTime(u)/(1000*60), grow : ns.getGrowTime(u)/(1000*60),hack:ns.getHackTime(u)/(1000*60)});
}

/**  @param {NS} ns */
function dfs(ns, u, depth) {
  if (depth == 0) return;

  parse(ns, u);
  visited.push(u,depth);
  let neighbors = ns.scan(u);
  for (let i = 0; i < neighbors.length; i++) {
    let v = neighbors[i];
    if (visited.includes(v)) continue;
    dfs(ns, v, depth - 1, parse);
  }
}

/** @param {NS} ns */
export async function main(ns) {
  visited=[],data=[];
  dfs(ns,"home",maxDepth);
  ns.write("moneylist.txt", JSON.stringify(data), "w");
  console.log(data)

}