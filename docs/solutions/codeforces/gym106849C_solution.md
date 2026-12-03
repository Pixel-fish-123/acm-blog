# gym106849C Clumsy Courier 题解

## 题意

在 $R$ 行 $C$ 列的网格上，从 $(1,1)$ 走到 $(R,C)$。每步向上下左右之一移动一格，不能越界，可以重复经过任意格子。要求恰好向上走 $U$ 步、向左走 $L$ 步，求不同移动序列的数量，对 $998244353$ 取模。

数据范围为 $2\le R,C\le 2000$，$0\le U,L\le 2000$。

## 核心思路

**算法类型**：计数DP、组合数学、乘法逆元。

竖直方向只改变行号，水平方向只改变列号。删除路线中的水平步，可以得到一条合法的竖直路线；删除竖直步，可以得到一条合法的水平路线。反过来，只要保留两条路线各自的步序，怎样交错它们都不会越界。因此先独立统计一维路线数，再乘上交错方案数。

以竖直方向为例。设 $f_u(x)$ 为从第 $1$ 行走到第 $x$ 行、恰好向上走 $u$ 步的方案数，且始终在 $[1,R]$ 内。没有向上步时，只有一直向下的一种走法，因此 $f_0(x)=1$。对于 $u\ge 1$，按最后一步分类：

$$
f_u(x)=f_u(x-1)+f_{u-1}(x+1).
$$

第一项是从上一行向下来，向上步数不变；第二项是从下一行向上来，要消耗一步向上步。令越界位置 $0$ 和 $R+1$ 的方案数为 $0$。按 $u$ 递增、$x$ 从小到大计算，就可以在同一数组上原地转移：左边已更新成当前轮，右边仍是上一轮。水平方向以同样的方式计算，得到恰好向左走 $L$ 步后到达第 $C$ 列的方案数 $g_L(C)$。

竖直总步数为 $V=R-1+2U$，水平总步数为 $H=C-1+2L$。在 $V+H$ 个位置中选出 $V$ 个放竖直步的方法有 $\binom{V+H}{V}$ 种，所以答案为

$$
f_U(R)\,g_L(C)\binom{V+H}{V}.
$$

代码直接计算三个阶乘，再用费马小定理求逆元。由于 $V+H<998244353$，分母中的阶乘在模意义下均非零。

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
const int MAXL = 0;
using std::cin;
using std::cout;
using std::endl;
using std::vector;
#define endl '\n' // 交互题记得去掉

long long qpow(long long a, long long b) {
    long long res = 1;
    a %= MOD1;
    while (b) {
        if (b & 1) res = res * a % MOD1;
        a = a * a % MOD1;
        b >>= 1;
    }
    return res;
}

void solve()
{
    // std::cout << std::fixed << std::setprecision(2);
    // std::cout.unsetf(std::ios::fixed);

    LL R, C, U, L;
    cin >> R >> C >> U >> L;

    LL V = R - 1 + 2 * U, H = C - 1 + 2 * L;
    LL V_H = V + H;
    
    //cout << V << " " << H << endl;

    LL v = 1, h = 1, v_h = 1;

    for (int i = 2; i <= V_H; i ++) {
        v_h = v_h * i % MOD1;
        if (i <= V) v = v * i % MOD1;
        if (i <= H) h = h * i % MOD1;
    }

    //cout << v << " " << h << " " << v_h << endl;

    v = qpow(v, MOD1 - 2);
    h = qpow(h, MOD1 - 2);

    vector<LL> dp1(R + 5, 1), dp2(C + 5, 1);
    
    dp1[0] = 0;
    dp1[R + 1] = 0;
    dp2[0] = 0;
    dp2[C + 1] = 0;

    for (int u = 1; u <= U; u ++) {
        for (int x = 1; x <= R; x ++) {
            dp1[x] = (dp1[x - 1] + dp1[x + 1]) % MOD1;
        }
    }

    for (int l = 1; l <= L; l ++) {
        for (int y = 1; y <= C; y ++) {
            dp2[y] = (dp2[y - 1] + dp2[y + 1]) % MOD1;
        }
    }

    LL res = dp1[R] * dp2[C] % MOD1;

    res = res * v_h % MOD1;
    res = res * v % MOD1;
    res = res * h % MOD1;

    cout << res << endl;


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

设模数为 $P=998244353$。两个一维 DP 分别耗时 $O(RU)$ 和 $O(CL)$，计算阶乘耗时 $O(V+H)$，快速幂求逆元耗时 $O(\log P)$。总时间复杂度为 $O(RU+CL+V+H+\log P)$，额外空间复杂度为 $O(R+C)$。
