# E 随机过程 题解

## 题意

独立随机生成 $n$ 个长为 $m$ 的字符串，每个位置都从 $26$ 个小写字母中等概率选取。将这些字符串插入字典树后，求节点数的最大值和期望，根节点也计入。两个答案都对 $998244353$ 取模，最大值需在取模前确定。

数据范围为 $1\le n,m\le 10^5$。

## 核心思路

**算法类型**：概率期望、Trie、乘法逆元。

深度 $i$ 的每个节点对应一个至少出现过一次的长度为 $i$ 的前缀。最大值与期望都可以按深度分别计算，再把 $i=0,\ldots,m$ 的贡献相加。

**最大值。** 一层至多有 $26^i$ 种前缀，而每个字符串只贡献一种，所以深度 $i$ 的节点数至多为 $\min(n,26^i)$。这个上界可以在每层同时达到：对 $t=0,\ldots,n-1$，把 $t$ 的最低 $m$ 位二十六进制数字从低到高映射为字母，不足的高位补零。其长度为 $i$ 的前缀恰好由 $t\bmod 26^i$ 决定，因而共有 $\min(n,26^i)$ 个不同前缀。

所以最大节点数为 $\sum_{i=0}^{m}\min(n,26^i)$。代码把用于比较的幂一直截到 $n$，避免溢出；只有累加结果才对模数取模。

**期望。** 固定深度 $i$ 的一种前缀 $s$。一个字符串的前缀不是 $s$ 的概率为 $1-1/26^i$，因此 $s$ 至少出现一次的概率为 $1-(1-1/26^i)^n$。对同层的 $26^i$ 种前缀分别取出现指示变量，再用期望的线性性，得到该层的期望节点数：

$$
26^i\left(1-\left(1-\frac{1}{26^i}\right)^n\right)
=26^i\cdot\frac{26^{in}-(26^i-1)^n}{26^{in}}.
$$

这一式在 $i=0$ 时也成立，贡献为根节点的 $1$。模数 $P=998244353$ 是素数且不整除 $26$，所以分母 $26^{in}$ 始终有逆元。代码用快速幂计算各项，并以 $P-2$ 次幂求分母的逆元。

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

long long qpow(long long a, long long b, LL MOD = MOD1) {
    long long res = 1;
    a %= MOD;
    while (b) {
        if (b & 1) res = res * a % MOD;
        a = a * a % MOD;
        b >>= 1;
    }
    return res;
}

void solve()
{
    LL n, m;
    cin >> n >> m;

    LL res1 = 0, res2 = 0;

    LL p = 1;
    for (LL i = 0; i <= m; i ++) {
        LL now = std::min(n, p);
        res1 = (res1 + now) % MOD1;
        p = std::min(p * 26, n);
    }

    for (LL i = 0; i <= m; i ++) {
        LL p = 0, q = 0, z = 0, r = 0;
        p = qpow(26, i * n);
        z = qpow(p, MOD1 - 2);
        q = qpow(26, i);
        r = q;
        q = (q - 1 + MOD1) % MOD1;
        q = qpow(q, n);
        p = (p - q + MOD1) % MOD1;
        p = (p * z % MOD1 * r % MOD1) % MOD1;

        res2 = (res2 + p) % MOD1;
    }

    cout << res1 << " " << res2 << endl;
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

最大值部分耗时 $O(m)$。期望部分枚举 $m+1$ 层，每层做常数次快速幂，指数至多为 $\max(mn,P-2)$，因此总时间复杂度为 $O(m(\log(mn+1)+\log P))$。额外空间复杂度为 $O(1)$。
