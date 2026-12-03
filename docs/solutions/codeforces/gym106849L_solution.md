# gym106849L Lookout Towers 题解

## 题意

给定一棵有 $N$ 个点的树，部分点设有瞭望塔，且至少有两座塔。求两座不同瞭望塔之间的最短距离，以及恰好达到这个距离的无序塔对数量。距离按路径经过的边数计算，$2\le N\le 2\times10^5$。

## 核心思路

**算法类型**：树形DP、DFS。

任选一个有塔的节点为根。对于节点 $u$，用 `dp[u]` 记录已合并部分中瞭望塔到 $u$ 的最短距离，用 `cnt[u]` 记录达到这一距离的塔数。还没合并子树时，已合并部分只有 $u$：若它有塔，状态为 $(0,1)$；否则为 $(+\infty,0)$。

依次合并 $u$ 的各个儿子 $v$。若 $v$ 的子树有塔，其中距离 $u$ 最近的塔距离为 `dp[v] + 1`，共有 `cnt[v]` 座。如果已合并部分也有塔，这两部分之间的路径都经过 $u$，所以跨两部分的最短距离及对应塔对数分别为

$$
\mathrm{dp}[u]+\mathrm{dp}[v]+1,\qquad
\mathrm{cnt}[u]\cdot\mathrm{cnt}[v].
$$

用这组结果更新全局答案：遇到更短的距离就替换距离与计数，遇到相同距离就累加计数。随后才把 $v$ 的子树并入 $u$ 的状态：距离更短就替换，距离相同就累加最近塔数。

每一对塔只会在它们的最近公共祖先处跨部分相遇：若一座塔就在祖先处，它属于起初已合并的部分；否则它们分属不同儿子，合并后一个儿子时才首次相遇。如果其中某座塔在所属部分内不是距祖先最近的，就能换成更近的塔，得到更短的跨部分距离，因此这对塔不可能达到全局最短距离。只记录最近距离和对应数量就足够了。

::: details 点击展开参考代码

## 参考代码

原实现使用递归 DFS。链形树上的递归深度可能达到 $N$；在栈空间不足的环境中，最大数据可能导致栈溢出。

```cpp
// 
#include <iostream>
#include <cstring>
#include <cstdio>
#include <algorithm>
#include <vector>
#include <queue>
#include <iomanip>
#include <string>
#include <map>
#include <stack>
#include <set>
#include <bitset>
#include <random>
#include <unordered_map>
#include <cmath>
#include <numeric>
#include <sstream>
#include <array>
// 支持lcm函数
#define LL long long
#define ULL unsigned long long
#define pair_int std::pair<int, int>
#define pair_LL std::pair<LL, LL>
const int INF_INT = 0x3f3f3f3f;
const LL INF_LL = 1e18;
const LL MOD1 = 998244353;
const LL MOD2 = 1e9 + 7;
const int MAXL = 2e5 + 5;
using std::cin;
using std::cout;
using std::endl;
using std::vector;
#define endl '\n' // 交互题记得去掉

vector<int> G[MAXL];
vector<int> tower;
LL cnt[MAXL], ans = 0, dp[MAXL];
int short_len = INF_INT;

void dfs(int u, int fa) {
    dp[u] = tower[u] ? 0 : INF_INT;
    cnt[u] = tower[u] ? 1 : 0;

    for (int next : G[u]) {
        if (next == fa) continue;

        dfs(next, u);

        if (!cnt[next]) continue;
        int dis = dp[next] + 1;

        if (cnt[u]) {
            int len = dp[u] + dis;
            LL ways = cnt[u] * cnt[next];

            if (len < short_len) {
                short_len = len;
                ans = ways;
            }
            else if (len == short_len) {
                ans += ways;
            }
        }

        if (dis < dp[u]) {
            dp[u] = dis;
            cnt[u] = cnt[next];
        }
        else if (dis == dp[u]) {
            cnt[u] += cnt[next];
        }
    }
}

void solve()
{
    // std::cout << std::fixed << std::setprecision(2);
    // std::cout.unsetf(std::ios::fixed);
    int n;
    cin >> n;

    int root = 0;
    tower.assign(n + 1, 0);

    for (int i = 1; i <= n; i ++) {
        cin >> tower[i];
        if (!root && tower[i]) {
            root = i;
        }
    }

    for (int i = 1; i < n; i ++) {
        int u, v;
        cin >> u >> v;
        G[u].push_back(v);
        G[v].push_back(u);
    }

    dfs(root, 0);

    cout << short_len << " " << ans << endl;

    return;
}

int main()
{
    std::ios::sync_with_stdio(false);
    cin.tie(nullptr);
    cout.tie(nullptr);
    int _ = 1;
    // cin >> _;
    for (int i = 0; i < _; i ++)
    {
        solve();
    }
    return 0;
}
```


:::

## 复杂度

每条边只在邻接表中检查两次，每次合并耗时 $O(1)$，总时间复杂度为 $O(N)$。邻接表和 DP 数组使用 $O(N)$ 空间，递归栈使用 $O(H)$ 空间，其中 $H$ 为树高；总空间复杂度为 $O(N)$。
