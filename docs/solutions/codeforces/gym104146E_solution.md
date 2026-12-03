# gym104146E Experiment - Anubis Edition! 题解

## 题意

这是交互计分题。先选出至多 $15$ 根已知整数重量的羽毛，并声明正整数上限 $M$；羽毛重量和 $M$ 均不能超过 $10^8$。接下来裁判至多给出 $100$ 颗心脏，每次可把当前心脏和选定的羽毛放入天平两侧，读出左盘比右盘重、轻或相等。要准确判断每颗心脏的重量：在 $[1,M]$ 内输出实际值，超过 $M$ 则输出 `HEAVY`。$M$ 越大，得分越高。

## 核心思路

**算法类型**：交互、构造、二分。

把心脏固定放在左盘。一根羽毛放在右盘、左盘或不放，分别给比较阈值贡献正重量、负重量或 $0$。选 $n=15$ 根羽毛，重量依次为 $2\cdot 3^0,2\cdot 3^1,\ldots,2\cdot 3^{n-1}$。则所有从 $2$ 到 $3^n-1$ 的正偶数都能作为阈值。

具体地，要比较心脏重量和 $2x$，先把 $x$ 写成平衡三进制，各位系数是 $-1,0,1$。从低位起取 $x\bmod 3$：余数为 $0,1$ 时直接使用对应系数，余数为 $2$ 时写成 $-1$ 并向高位进 $1$。前 $n$ 位能表示从 $-(3^n-1)/2$ 到 $(3^n-1)/2$ 的每个整数：加入新一位时，较低各位的连续区间平移 $-3^i,0,3^i$ 后刚好相邻。把系数为 $1$ 的羽毛放右盘，系数为 $-1$ 的放左盘，左右盘的差便等于心脏重量减 $2x$。

对这些偶数阈值二分。若天平平衡，阈值就是重量；若从未平衡，找到第一个严格大于重量的偶数 $e$，重量只能是 $e-1$。如果不存在这样的偶数且未命中重量，就说明重量大于最大阈值。因此可以声明 $M=3^{15}-1=14348906$。每次称重输出后读取裁判响应，遇到 `>:(` 或输入结束就立即退出；提交答案后也只有收到 `:)` 才继续。

这个 $M$ 已达上界。任意 $n$ 根羽毛有 $3^n$ 种带符号的摆放方式，交换正负号会得到相反的阈值，因此不同的正阈值最多有 $t=(3^n-1)/2$ 个。所有称重至多把正整数重量分成 $t$ 个阈值点和 $t+1$ 个开区间；最大阈值上方的区间包含任意大的重量，只能归为 `HEAVY`。其余每一类最多能确定一个精确重量，所以 $M\le 2t=3^n-1$。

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

void check(LL need) {
    LL X = need / 2;
    vector<int> lpan = {0}, rpan;

    for (int i = 1; i <= 15; i ++) {
        LL now = X % 3;
        X /= 3;
        if (now == 1) {
            rpan.push_back(i);
        }
        else if (now == 2) {
            lpan.push_back(i);
            X += 1;
        }
    }

    cout << lpan.size() << endl;
    for (auto &x : lpan) {
        cout << x << " ";
    }
    cout << endl;

    cout << rpan.size() << endl;
    for (auto &x : rpan) {
        cout << x << " ";
    }
    cout << endl;
}

bool solve()
{
    LL lo = 1, hi = 7174453;
    LL ans = -1;
    LL first_larger_even = -1;

    while (lo <= hi) {
        LL mid = (lo + hi) >> 1;
        cout << "WEIGH" << endl;
        check(2 * mid);
        std::string response;
        if (!(cin >> response) || response == ">:(") {
            return false;
        }

        if (response == "=") {
            ans = 2 * mid;
            break;
        }
        else if (response == "<") {
            first_larger_even = 2 * mid;
            hi = mid - 1;
        }
        else {
            lo = mid + 1;
        }
    }

    cout << "VERDICT\n";
    if (ans != -1) {
        cout << "EXACT" << endl;
        cout << ans << endl;
    } else if (first_larger_even != -1) {
        cout << "EXACT" << endl;
        cout << (first_larger_even - 1) << endl;
    } else {
        cout << "HEAVY" << endl;
    }

    std::string s;
    return (cin >> s) && s == ":)";
}

int main()
{
    cout << 15 << endl;
    LL res = 1;
    for (int i = 0; i < 15; i ++) {
        cout << 2 * res << " ";
        res *= 3;
    }
    cout << endl; 
    cout << 14348906 << endl;

    // 预处理一下
    // ========================================================== //

    int _ = 1;
    if (!(cin >> _)) return 0;
    for (int i = 0; i < _; i ++)
    {
        if (!solve()) return 0;
    }
    return 0;
}
```


:::

## 复杂度

每颗心脏需要 $O(\log M)$ 次称重，处理一次称重需要 $O(n)$ 时间和 $O(n)$ 额外空间。对于 $T$ 颗心脏，总时间复杂度为 $O(n+Tn\log M)$，额外空间复杂度为 $O(n)$。
