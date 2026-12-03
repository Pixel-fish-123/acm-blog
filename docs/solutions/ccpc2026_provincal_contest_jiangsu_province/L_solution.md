# L Two-Player Game 题解

## 题意

给定一个长度为 $n$ 的正整数数组。Insight 先手，双方轮流操作。每次选择一个满足 $a_i>0$ 的下标 $i$，先把其他元素更新成 $\min(a_j,a_i)$，再把 $a_i$ 减 $1$。轮到某人操作时，若所有元素都是 $0$，则此人输。求双方都采用最优策略时的获胜者。

共有 $T$ 组数据，$1\le T\le 10^4$，$1\le n\le 5\times10^5$，$1\le a_i\le 10^9$，所有测试用例的 $n$ 之和不超过 $2\times10^6$。

## 核心思路

**算法类型**：博弈论、排序。

把每个 $a_i$ 看成一列方格。第 $h$ 层的宽度是高度至少为 $h$ 的列数。把宽度相同的连续层合在一起，得到若干段；从下向上，各段的宽度严格递减。

一次操作选中了某列的当前高度 $h$。第 $h$ 层一定是所在段的最上面一层，因为有列恰好在这一层结束，上一层的宽度会更小。反过来，每一段的顶层都至少有一列恰好在这里结束，因此都可以被选中。若被选中的段宽为 $w$，操作会删除它上方的所有层，再把它的顶层宽度从 $w$ 变成 $w-1$。原来的 $w$ 宽段少了一层；若 $w=1$，新顶层直接消失。

**必败态恰好是每个奇数宽度的段都有偶数层的局面。**

- 若当前满足这个条件，选中的段宽 $w$ 为奇数时，其原有层数从偶数变成奇数；若 $w$ 为偶数，则会产生一个宽度为奇数且只有一层的新顶段。无论选哪一段，操作后都不再满足条件。
- 若当前不满足条件，就从下往上找到第一个宽度、层数均为奇数的段，选择它的顶层。其上所有段被清除，它自身剩余偶数层，新的顶层宽度为偶数（或直接消失），下方各段仍满足条件，所以一步就能走到满足条件的局面。

全空局面满足条件且无步可走；每步至少删去一个方格，因此上述判定确立了必败态与必胜态。

实现时，先检查宽为 $n$、层数为 $\min a_i$ 的底段，二者均为奇数便可直接判 Insight 获胜。否则将数组降序排序，并在末尾补 $0$。扫描到严格下降的位置 $i$（从 $0$ 开始编号）时，恰有前 $i$ 列覆盖这段，因此段宽为 $i$，层数是相邻两个不同高度之差。若两者同时为奇数，先手 Insight 胜；若扫描结束都没有这样的段，后手 Maya 胜。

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
void solve()
{
    // std::cout << std::fixed << std::setprecision(2);
    // std::cout.unsetf(std::ios::fixed);
    int n;
    int minn = INF_INT;
    cin >> n;

    vector<int> arr(n, 0);

    for (int i = 0; i < n; i ++) {
        cin >> arr[i];
        minn = std::min(minn, arr[i]);
    }

    LL tot = 1LL * minn * n % 2;
    if (tot) {
        cout << "Insight" << endl;
        return;
    }

    arr.push_back(0);

    std::sort(arr.begin(), arr.end(), std::greater<int>());

    int top_ = arr[0];

    for (int i = 0; i <= n; i ++) {
        //cout << i << " " << arr[i] << endl;
        if (top_ != arr[i]) {
            int high = top_ - arr[i];
            if (i % 2 == 1 && high % 2 == 1) {
                cout << "Insight" << endl;
                return;
            }
            top_ = arr[i];
        }
    }

    cout << "Maya" << endl;

    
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

单组时间复杂度为 $O(n\log n)$，其中读入和扫描各用 $O(n)$ 时间；若在检查底段时直接得出结果，只需 $O(n)$ 时间。额外空间复杂度为 $O(n)$。
