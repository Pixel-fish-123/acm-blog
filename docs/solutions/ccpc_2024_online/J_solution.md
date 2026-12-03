# J 找最小 题解

## 题意

给定两个长度为 $n$ 的序列 $a,b$，可以任意次交换对应位置的 $a_i,b_i$。设 $f(A)$ 为序列 $A$ 中所有元素的按位异或和，求交换后 $\max(f(a),f(b))$ 的最小值。

共有 $T$ 组数据，$1\le T\le 10^5$，$1\le n\le10^6$，$\sum n\le10^6$，$0\le a_i,b_i<2^{31}$。

## 核心思路

**算法类型**：线性基、贪心。

设两个序列的初始异或和为 $A,B$。交换第 $i$ 对元素，相当于同时给 $A,B$ 异或上 $d_i=a_i\oplus b_i$。同一位置交换两次会抵消，所以所有结果都可以写成 $(A\oplus x,B\oplus x)$，其中 $x$ 是若干 $d_i$ 的异或和。

对 $d_i$ 建立线性基，令 `p[i]` 的最高位为 $i$。按位从高到低决定是否选入基向量：在第 $i$ 位，较高位的基向量已经固定，较低位的基向量不会改变这一位。若 `p[i]` 存在，就可以自由决定这一位；否则它已由前面的选择确定。

若 $A=B$，两个结果始终相等，只需最小化 $A\oplus x$。从高位向低位尽量令 $x$ 的对应位等于 $A$，就能使结果的对应位为 $0$。

若 $A\ne B$，记 $h$ 为 $A\oplus B$ 的最高置位。对任意 $x$，两个结果在 $h$ 以上的各位相同，且在第 $h$ 位必然不同。因此：

1. 对所有高于 $h$ 的位，优先把共有的高位前缀贪心最小化。这些位的优先级高于后续的所有选择。
2. 枚举 $x$ 的第 $h$ 位为 $0$ 或 $1$。如果没有 `p[h]` 且当前位不等于枚举值，这个分支不可行。对可行分支，两个结果中第 $h$ 位为 $1$ 的那个一定较大，其对应的初始值记为 $V$。
3. 在低于 $h$ 的位贪心最小化 $V\oplus x$。低位的选择不会改变两者的大小关系，因此只需考虑较大者。比较两个可行分支的结果取较小值。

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
const int MAXL = 1e6 + 5;
using std::cin;
using std::cout;
using std::endl;
using std::vector;
#define endl '\n' // 交互题记得去掉

const int B = 30;

void solve()
{
    // std::cout << std::fixed << std::setprecision(2);
    // std::cout.unsetf(std::ios::fixed);

    int n;
    cin >> n;
    
    vector<int> arr(n, 0), brr(n, 0);
    vector<int> p(B + 1, 0);

    int TA = 0, TB = 0;

    auto add = [&](int x) -> void {
        for (int i = B; i >= 0; i --) {
            if ((x >> i & 1) == 0) continue;
            if (!p[i]) {
                p[i] = x;
                return;
            }
            x ^= p[i];
        }
    };

    for (int i = 0; i < n; i ++) {
        cin >> arr[i];
        TA ^= arr[i];
    }

    for (int i = 0; i < n; i ++) {
        cin >> brr[i];
        TB ^= brr[i];
        add(arr[i] ^ brr[i]);
    }

    if (TA == TB) {
        int x = 0;
        for (int i = B; i >= 0; i --) {
            if (p[i] && ((x >> i & 1) != (TA >> i & 1))) {
                x ^= p[i];
            }
        }
        int res = TA ^ x;
        cout << res << endl;
        return;
    }

    int hb = B;
    while (((TA ^ TB) >> hb & 1) == 0) {
        hb --;
    }

    int x = 0;
    for (int i = B; i > hb; i --) {
        if (p[i] && ((x >> i & 1) != (TA >> i & 1))) {
            x ^= p[i];
        } 
    }

    int ans = INT32_MAX;

    for (int k = 0; k < 2; k ++) {
        int y = x;

        if (p[hb]) {
            if (((y >> hb) & 1) != k) y ^= p[hb];
        }
        else {
            if (((y >> hb) & 1) != k) continue;
        }

        int V = (((TA ^ y) >> hb) & 1) ? TA : TB;

        for (int i = hb - 1; i >= 0; i --) {
            if (p[i] && ((y >> i & 1) != (V >> i & 1))) {
                y ^= p[i];
            }

        }
        
        ans = std::min(ans, std::max(TA ^ y, TB ^ y));
    }

    cout << ans << endl;

    return;
}

int main()
{
    std::ios::sync_with_stdio(false);
    cin.tie(nullptr);
    cout.tie(nullptr);
    int _ = 1;
    cin >> _;
    for (int i = 0; i < _; i ++)
    {
        solve();
    }
    return 0;
}
```


:::

## 复杂度

设 $W=31$ 为数的二进制位数。单组建线性基耗时 $O(nW)$，按位贪心耗时 $O(W)$，总时间复杂度为 $O(nW)$。代码存储两条输入序列和线性基，额外空间复杂度为 $O(n+W)$。
