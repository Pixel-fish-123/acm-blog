# B Galaxy of Stars in a Dream 题解

## 题意

给定非负整数 $x$，选出三个非负整数 $a,b,c$，满足 $ab+c=x$。求 $\max(a,b,c)-\min(a,b,c)$ 的最小值。

共有 $T$ 组数据，$1\le T\le 10^5$，$0\le x\le 10^9$。

## 核心思路

**算法类型**：枚举、数学。

交换 $a,b$ 不影响答案，令 $a\le b$。记 $n=\lfloor\sqrt{x}\rfloor$，由 $a^2\le ab\le x$ 得到 $a\le n$。当 $a=0$ 时，$c=x$，而三元组中已经出现了 $0$ 和 $x$，所以这一类的最优极差就是 $x$，用它初始化答案。

固定一个 $a>0$ 后，$b$ 的可行区间为 $[a,\lfloor x/a\rfloor]$，且 $c=x-ab$。随着 $b$ 变大，$c$ 变小：

- 当 $b\le c$ 时，$a\le b\le c$，极差为 $c-a$，随 $b$ 增大而减小。
- 当 $b\ge c$ 时，$b$ 是最大值，极差为 $\max(b-a,b-c)$，随 $b$ 增大而增大。

两段的分界点由 $b=c$ 给出，即 $b=x/(a+1)$。因此只需检查分界点相邻的两个整数；若分界点落在 $a$ 左侧，则从左端点 $a$ 开始。代码先取 $b=\max(a,\lfloor x/(a+1)\rfloor)$，再检查 $b+1$，第二个候选在 $c\ge 0$ 时才可行。

从 $n$ 向下枚举 $a$。当 $n\ge 1$ 时，任意可行三元组的最大值至少为 $n$，因为若三者都不超过 $n-1$，就有 $ab+c\le (n-1)^2+(n-1)<x$。而最小值不超过当前的 $a$，所以极差至少为 $n-a$。如果这个下界已经不小于当前答案，继续减小 $a$ 也不会改进答案，可以停止。

::: details 点击展开参考代码

## 参考代码

```cpp
#include <bits/stdc++.h>
using namespace std;
#define LL long long

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int T;
    cin >> T;

    while (T--) {
        LL x;
        cin >> x;

        LL n = sqrt((long double)x);
        LL res = x;

        for (LL a = n; a >= 1; a--) {
            if (n - a >= res) break;

            LL b = max(a, x / (a + 1));
            LL c = x - a * b;

            res = min(res, max({a, b, c}) - min({a, b, c}));

            b++;
            c -= a;

            if (c >= 0) {
                res = min(res, max({a, b, c}) - min({a, b, c}));
            }
        }

        cout << res << '\n';
    }

    return 0;
}
```


:::

## 复杂度

单组时间复杂度为 $O(1+x^{1/4})$，额外空间复杂度为 $O(1)$。

为说明剪枝后的枚举次数，令 $x=n^2+r$，则 $0\le r\le 2n$。当 $n\ge 2$ 时，可以在距离 $n$ 不超过 $\sqrt n$ 的位置找到极差为 $O(\sqrt n)$ 的可行三元组：

- 若 $r\le n$，取满足 $d^2\le n-r$ 的最大整数 $d$，令 $a=n-d,\ b=n+d$。此时 $c=r+d^2$，且 $0\le n-c\le 2d$。
- 若 $r>n$，取满足 $d(d+1)\le 2n-r$ 的最大整数 $d$，令 $a=n-d,\ b=n+d+1$。此时 $c=r-n+d(d+1)$，且 $0\le n-c\le 2d+1$。

两种情况下 $d\le\sqrt n$。若循环没有提前结束，枚举到 $a=n-d$ 时，答案就会降到 $O(\sqrt n)$；随后 $n-a$ 达到这一量级便会触发剪枝。由于 $\sqrt n=O(x^{1/4})$，得到上述时间界。
