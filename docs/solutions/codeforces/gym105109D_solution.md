# gym105109D Counting Records 题解

## 题意

已知前 $n$ 天每天发布的唱片数 $f(1),\ldots,f(n)$。从第 $n+1$ 天开始，把最近 $n$ 天的唱片数分别乘方，再相乘：

$$
f(x)=f(x-1)^{f(1)}f(x-2)^{f(2)}\cdots f(x-n)^{f(n)}.
$$

每个位置的指数始终是输入给出的 $f(1),\ldots,f(n)$。求第 $k$ 天的唱片数 $f(k)$ 对 $10^9+7$ 取模后的结果。

数据范围：$1 \le n \le 50$，$1 \le k \le 10^{18}$，$1 \le f(i) \le 10^9$。

## 核心思路

**算法类型**：矩阵快速幂、数论。

记 $a_i=f(i)$（$1\le i\le n$），$p=10^9+7$。若 $k\le n$，直接输出 $a_k$。

**展开乘积，得到指数递推。** 把初值 $a_1,\ldots,a_n$ 分别看成带编号的底数，记 $E_{x,i}$ 为 $f(x)$ 展开后 $a_i$ 的指数。最初 $f(x)=a_x$，所以 $E_{x,x}=1$，同一行其他指数为 $0$。当 $x>n$ 时，代入原递推：

$$
\begin{aligned}
f(x)
&=\prod_{j=1}^{n}f(x-j)^{a_j}\\
&=\prod_{j=1}^{n}\left(\prod_{i=1}^{n}a_i^{E_{x-j,i}}\right)^{a_j}\\
&=\prod_{i=1}^{n}a_i^{\,a_1E_{x-1,i}+a_2E_{x-2,i}+\cdots+a_nE_{x-n,i}}.
\end{aligned}
$$

因此 $E_{x,i}=\sum_{j=1}^{n}a_jE_{x-j,i}$。所有底数的指数共用同一组递推系数 $a_1,\ldots,a_n$。

**用矩阵推进指数。** 矩阵 $S_x$ 从上到下存第 $x,x-1,\ldots,x-n+1$ 天的指数，列按底数 $a_n,\ldots,a_1$ 排列。推进一天时，第一行由旧矩阵的各行加权求和，其余行顺次下移，因此

$$
S_{x+1}=A S_x,\qquad
A=\begin{pmatrix}
a_1 & a_2 & \cdots & a_n\\
1 & 0 & \cdots & 0\\
 & \ddots & \ddots & \vdots\\
0 & \cdots & 1 & 0
\end{pmatrix}.
$$

第 $n$ 天的状态是 $S_n=I$，所以 $S_k=A^{k-n}$。例如样例中 $a_1=2,a_2=3$，$A^2$ 的第一行是 $(7,6)$，对应 $f(4)=3^7\cdot 2^6$。

**先算指数，再还原答案。** 因为 $1\le a_i<p$，费马小定理给出 $a_i^{p-1}\equiv1\pmod p$，所以矩阵快速幂只需对 $p-1$ 取模。记 `Pm` 为算出的矩阵，其第一行按 $a_n,\ldots,a_1$ 排列；下标从 $0$ 开始，$a_i$ 对应的指数为 `Pm[0][n-i]`。最后计算

$$
f(k)\equiv \prod_{i=1}^{n}a_i^{\,\mathrm{Pm}[0][n-i]}\pmod p.
$$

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
const LL MOD = 1e9 + 7;
const int MAXL = 0;
using std::cin;
using std::cout;
using std::endl;
using std::vector;
#define endl '\n' // 交互题记得去掉

vector<LL> f;

vector<vector<LL>> mul(const vector<vector<LL>> &A, const vector<vector<LL>> &B, LL mod) {
    int s = A.size();
    vector<vector<LL>> C(s, vector<LL>(s, 0));
    for (int i = 0; i < s; i ++) {
        for (int j = 0; j < s; j ++) {
            if (!A[i][j]) continue;
            LL a = A[i][j];
            for (int k = 0; k < s; k ++) {
                C[i][k] = (C[i][k] + a * B[j][k]) % mod;
            }
        }
    }
    return C;
}

vector<vector<LL>> mpow(vector<vector<LL>> A, LL e, LL mod) {
    int s = A.size();
    vector<vector<LL>> R(s, vector<LL>(s, 0));
    for (int i = 0; i < s; i ++) {
        R[i][i] = 1;
    }
    for (; e; e >>= 1) {
        if (e & 1) {
            R = mul(R, A, mod);
        }
        A = mul(A, A, mod);
    }
    return R;
}

LL qpow(LL a, LL p, LL mod) {
    a %= mod;
    LL res = 1;
    for (; p; p >>= 1) {
        if (p & 1) res = res * a % mod;
        a = a * a % mod;
    }
    return res;
}

void solve()
{
    // std::cout << std::fixed << std::setprecision(2);
    // std::cout.unsetf(std::ios::fixed);
    LL n, k;
    cin >> n >> k;
    f.resize(n + 1);

    for (int i = 1; i <= n; i ++) {
        cin >> f[i];
    }

    if (k <= n) {
        cout << f[k] % MOD << endl;
    }
    else {
        LL s = n;
        vector<vector<LL>> A(s, vector<LL>(s, 0));
        for (int j = 0; j < s; j ++) {
            A[0][j] = f[j + 1] % (MOD - 1);
        }
        for (int j = 1; j < s; j ++) {
            A[j][j - 1] = 1;
        }

        vector<vector<LL>> Pm = mpow(A, k - n, MOD - 1);
        LL ans = 1;

        for (int j = 0; j < s; j ++) {
            ans = ans * qpow(f[j + 1] % MOD, Pm[0][s - 1 - j], MOD) % MOD;
        }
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

- 当 $k>n$ 时，矩阵快速幂耗时 $O(n^3\log(k-n+1))$，最后的 $n$ 次快速幂耗时 $O(n\log p)$，空间复杂度为 $O(n^2)$。
- 当 $k\le n$ 时，读入耗时 $O(n)$，存储输入使用 $O(n)$ 空间。
