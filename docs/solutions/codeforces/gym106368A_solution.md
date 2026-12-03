# gym106368A Forgetful Shustrik and the Remote Control 题解

## 题意

计算器上的初始整数为 $A$。每一步可对当前值执行加 $M$、减 $M$、乘 $M$，或取模 $M$（得到 $[0,M-1]$ 内的余数）。要求用最少的操作，使最终值模 $N$ 等于 $B$。输出最短操作序列的长度以及对应的 `+`、`-`、`*`、`%` 字符串；若不可达则输出 `-1`。

数据范围为 $|A|\le 10^9$、$1\le M\le 10^9$、$0\le B<N\le 2\times 10^6$。

## 核心思路

**算法类型**：BFS、同余。

把当前值 $X$ 写成 $X=kM+p$，其中 $0\le p<M$。加减 $M$ 或取模 $M$ 都不改变余数 $p$，乘 $M$ 则把 $p$ 变成 $0$。所以 $p$ 只可能是初始余数 $p_0$ 或 $0$。再观察目标和后续转移都只依赖 $k\bmod N$，于是只需保留状态 $(f,k\bmod N)$：$f=1$ 表示余数为 $p_0$，$f=0$ 表示余数为 $0$。哪怕两个余数刚好相同，保留两份状态也不影响最短路。

设状态里的商余数为 $r$，余数为 $p$，则四种操作的转移为：

- `+`：把 $r$ 改为 $(r+1)\bmod N$，$f$ 不变。
- `-`：把 $r$ 改为 $(r-1)\bmod N$ 的非负余数，$f$ 不变。
- `*`：当前的 $X$ 成为新商，因为 $XM=X\cdot M+0$。因此新状态为 $(0,(rM+p)\bmod N)$。
- `%`：结果只剩 $p$，因此新状态为 $(f,0)$。

对于负数 $A$，C++ 的除法向零截断；若 `A % M` 为负，需要将余数加 $M$、商减 $1$，再把商归一化到 $[0,N-1]$。由于每一步的转移和达标判定都由压缩后的状态唯一决定，搜索图中的路径与真实操作序列一致。

每条边代表一次操作，从初始状态 BFS，首次到达满足 $(rM+p)\bmod N=B$ 的状态就是最短答案。记录每个新状态的前驱和操作，从终点回溯再反转。如果初始值已经达标，直接输出长度 $0$ 和一行空序列。

::: details 点击展开参考代码

## 参考代码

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
const int MAXL = 2e6 + 5;
using std::cin;
using std::cout;
using std::endl;
using std::vector;
#define endl '\n' // 交互题记得去掉

void solve()
{
    // std::cout << std::fixed << std::setprecision(2);
    // std::cout.unsetf(std::ios::fixed);
    LL A, M, B, N;
    cin >> A >> M >> B >> N;

    LL p0 = A % M, k0 = A / M;

    if (p0 < 0) {
        p0 += M;
        k0 -= 1;
    }

    k0 %= N;
    if (k0 < 0) {
        k0 += N;
    }

    LL n = 2 * N;

    auto cal = [&](int f, int k) -> LL{
        LL p = (f == 1) ? p0 : 0;
        return (k * M + p) % N;
    };

    vector<LL> pre(n + 1, -1);
    vector<char> op(n + 1, 0);
    std::queue<LL> q;

    LL st = N + k0;
    pre[st] = st;
    q.push(st);


    if (cal(1, k0) == B) {
        cout << 0 << endl << endl;
        return;
    }

    LL res = -1;

    while (q.size() && res == -1) {
        int cur = q.front();
        q.pop();

        int f = cur / N, k = cur % N;
        LL p = (f == 1) ? p0 : 0;

        int nf[4], nk[4];
        char s[4] = {'+', '-', '*', '%'};

        nf[0] = f; nk[0] = (k + 1) % N;
        nf[1] = f; nk[1] = (k - 1 + N) % N;
        nf[2] = 0; nk[2] = (k * M + p) % N;
        nf[3] = f; nk[3] = 0;
        
        for (int i = 0; i < 4; i ++) {
            LL next = nf[i] * N + nk[i];
            if (pre[next] != -1) continue;

            pre[next] = cur;
            op[next] = s[i];

            if (cal(nf[i], nk[i]) == B) {
                res = next;
                break;
            }

            q.push(next);
        }
    }

    if (res == -1) {
        cout << -1 << endl;
        return;
    }
    else {
        std::string ans;
        while (res != st) {
            ans.push_back(op[res]);
            res = pre[res];
        }

        std::reverse(ans.begin(), ans.end());
        cout << ans.size() << endl;
        cout << ans << endl;
    }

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

状态至多有 $2N$ 个，每个状态检查四条出边，回溯序列的长度也不超过状态总数。因此时间复杂度和额外空间复杂度均为 $O(N)$。
