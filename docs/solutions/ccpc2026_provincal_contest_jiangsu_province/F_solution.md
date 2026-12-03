# F Counting 题解

## 题意

有一个未知的非负整数数组 $a$ 和一个未知的正整数 $m$。给定长度为 $n$ 的数组 $b$，已知 $b_i=a_i\bmod m$。求所有满足条件的 $a$ 的 $\operatorname{mex}(a)$ 一共能取多少个不同的值。$\operatorname{mex}$ 是数组中没有出现的最小非负整数。

数据范围为 $1\le n\le 10^5$、$0\le b_i\le 10^9$，原数组元素没有上界。

## 核心思路

**算法类型**：同余、排序。

记 $M=\max b_i$，$p=\operatorname{mex}(b)$，$c_r$ 为余数 $r$ 在 $b$ 中的出现次数。由于 $b_i$ 是余数，合法的模数都满足 $m>M$。

固定 $m$ 后，余数为 $r$ 的 $c_r$ 个位置可以分别放入 $r,r+m,r+2m,\ldots$ 中的任意数。为了让最小缺失值尽可能大，用这些位置放入该序列最小的 $c_r$ 项。此时该余数类的第一个缺失值是 $r+mc_r$，因此能达到的最大 $\operatorname{mex}$ 为

$$
K(m)=\min_{0\le r<m}(r+mc_r).
$$

对于任意 $0\le k\le K(m)$，上述分配里已经有 $0,\ldots,k-1$。保留这些值，把其余位置全部改为同余且大于 $k$ 的数，就能令 $\operatorname{mex}(a)=k$。所以只需求所有合法模数下最大的 $K(m)$，再加 $1$。

- 若 $p\le M$，余数 $0,\ldots,p-1$ 都出现过，而 $p$ 从未出现。对任意 $m>M$，可以放入 $0,\ldots,p-1$，但一定放不入 $p$，故 $K(m)=p$。
- 若 $p=M+1$，余数 $0,\ldots,M$ 全部出现。对于 $m>p$，余数 $p$ 缺失，故 $K(m)=p$。取 $m=p$ 时没有缺失余数，设 $q=\min_{0\le r<p}c_r$，$s$ 是第一个满足 $c_s=q$ 的余数。此时 $K(p)=pq+s$：前 $q$ 轮都能填满 $p$ 个连续值，第 $q+1$ 轮只能填到 $s-1$。由于 $q\ge 1$，这个结果至少为 $p$，因此可直接输出 $pq+s+1$。

代码先排序求 $p$，同时记录较小余数的频次。只有 $p=M+1$ 时才会遍历全部余数，此时 $M+1=p\le n$，所以计数数组不必开到 $10^9$。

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
const int MAXL = 1e5 + 5;
using std::cin;
using std::cout;
using std::endl;
using std::vector;
#define endl '\n' // 交互题记得去掉

void solve()
{
    // std::cout << std::fixed << std::setprecision(2);
    // std::cout.unsetf(std::ios::fixed);

    int n;
    cin >> n;
    vector<int> arr(n);
    vector<int> cnt(MAXL, 0);

    for (int i = 0; i < n; i ++) {
        cin >> arr[i];
    }

    std::sort(arr.begin(), arr.end());

    int mex = 0;
    for (int i = 0; i < n; i ++) {
        if (mex == arr[i]) mex ++;
        if (arr[i] < MAXL) {
            cnt[arr[i]] ++;
        }
    }

    if (mex == arr[n - 1] + 1) {
        int minn = INF_INT;
        for (int i = 0; i <= arr[n - 1]; i ++) {
            minn = std::min(cnt[i], minn);
        }
        //cout << mex << " " << minn << endl;
    
        int res = minn * mex - 1;
        //cout << res << endl;

        for (int i = 0; i <= arr[n - 1]; i ++) {
            if (cnt[i] - minn > 0) res ++;
            else break;
        }

        cout << res + 2 << endl;
    }
    else {
        cout << mex + 1 << endl;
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

设代码中计数数组的长度为 $U=10^5+5$。排序耗时 $O(n\log n)$，随后若需遍历余数，最多遍历 $p\le n$ 个；初始化计数数组耗时 $O(U)$。因此总时间复杂度为 $O(n\log n+U)$，额外空间复杂度为 $O(n+U)$。
