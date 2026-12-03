# gym106849I Imprecise Location 题解

## 题意

有 $N$ 个轴对齐矩形。任意两个矩形要么严格包含，要么互不相交，边界不会接触或交叉。每个询问给定 $(X,Y,R)$，表示由 $(X-R,Y-R)$ 和 $(X+R,Y+R)$ 确定的闭正方形；$R=0$ 时退化为一个点。求完整包含该正方形的面积最小的矩形编号，若不存在则输出 `*`。题目保证正方形的角不在任何矩形边界上。

数据范围为 $1\le N,Q\le 2\times 10^5$，矩形坐标及询问中心的坐标绝对值不超过 $10^9$，$0\le R\le 10^9$。

## 核心思路

**算法类型**：扫描线、线段树、倍增、离散化。

严格包含关系构成一片森林：每个矩形的父亲是直接包含它的最小矩形，编号 $0$ 表示没有父亲。完整包含查询正方形的矩形一定包含它的中心，所以可以先找到包含中心的最内层矩形，再沿祖先链找第一个完整包含正方形的矩形。严格包含时面积递增，无需求实际面积。

沿 $x$ 轴扫描，把矩形左边、询问中心、矩形右边分别作为进入、查询、离开事件。离散化矩形边界和查询中心的 $y$ 坐标，线段树维护扫描线上每个离散位置所在的最内层矩形，支持区间覆盖和单点查询。

- **进入矩形**：查询它左下角的 $y$ 坐标。此时子矩形尚未进入，能覆盖这一点的活动矩形都包含它，取到的最内层矩形就是父亲。随后把自己的 $y$ 区间覆盖为自己的编号，并利用已知的父亲预处理倍增表。
- **离开矩形**：它的所有子矩形都已经离开，且同一时刻不相交的矩形不会覆盖这段 $y$ 区间，故可以直接把这段区间恢复成父亲的编号。
- **查询中心**：单点查询中心的 $y$ 坐标，记下其所在的最内层矩形。同一个 $x$ 先处理进入，再查询，最后处理离开，使矩形的左右端点都按闭区间处理。

检查一个矩形能否包含正方形，只需比较横纵坐标的四个极值。若最内层矩形已经包含它，直接返回；否则沿祖先链从大到小枚举跳跃长度，尽量跳到仍然不满足的最高祖先。由于一旦满足，其所有祖先也满足，该节点的父亲就是答案；若父亲是 $0$，说明无解。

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
const int MAXL = 2e5 + 5;
const int LOG = 20;
using std::cin;
using std::cout;
using std::endl;
using std::vector;
#define endl '\n' // 交互题记得去掉

struct Rectangle {
    LL x_1, y_1, x_2, y_2;
};

struct Query {
    LL x, y, r;
    LL belong;
};

struct Event {
    LL x;
    int l, r;
    int id, type;
};

enum {
    ENTER,
    QUERY,
    LEAVE
};

struct SegTree {
    int n;
    vector<LL> tag;

    SegTree(int _n) : n(_n) {
        tag.assign(4 * n + 5, -1);
        tag[1] = 0;
    }

    void pushdown(int p) {
        if (tag[p] == -1) {
            return;
        }

        tag[p << 1] = tag[p];
        tag[p << 1 | 1] = tag[p];
        tag[p] = -1;
    }

    void update(int p, int l, int r, int ql, int qr, int id) {
        if (ql <= l && r <= qr) {
            tag[p] = id;
            return;
        }

        pushdown(p);

        int mid = (l + r) >> 1;

        if (ql <= mid) {
            update(p << 1, l, mid, ql, qr, id);
        }
        if (qr > mid) {
            update(p << 1 | 1, mid + 1, r, ql, qr, id);
        }
    }

    int query(int p, int l, int r, int pos) {
        if (tag[p] != -1) {
            return tag[p];
        }

        int mid = (l + r) >> 1;

        if (pos <= mid) {
            return query(p << 1, l, mid, pos);
        }
        else {
            return query(p << 1 | 1, mid + 1, r, pos);
        }
    }
};

int n, q, c;
vector<Event> events;
vector<Rectangle> Rect;
vector<Query> querys;
vector<LL> arr, d;

int up[MAXL][LOG + 1];
int belong[MAXL];

void pre_solve() {
    c = arr.size();

    for (int i = 0; i < c; i ++) {
        d.push_back(arr[i]);
    }

    std::sort(d.begin(), d.end());
    d.erase(std::unique(d.begin(), d.end()), d.end());

    c = d.size();
}

int get_id(LL y) {
    return std::lower_bound(d.begin(), d.end(), y) - d.begin() + 1;
}

bool check(int u, LL *x, LL *y) {
    u = u - 1;
    bool p1 = Rect[u].x_1 <= x[0] && Rect[u].x_2 >= x[1];
    bool p2 = Rect[u].y_1 <= y[0] && Rect[u].y_2 >= y[1];
    return p1 && p2;
}

int solve_query(int u, LL x, LL y, LL r) {
    LL x_[2] = {x - r, x + r};
    LL y_[2] = {y - r, y + r};

    if (u == 0) {
        return 0;
    }

    if (check(u, x_, y_)) {
        return u;
    }

    for (int k = LOG - 1; k >= 0; k --) {
        int v = up[u][k];
        if (v != 0 && !check(v, x_, y_)) {
            u = v;
        }
    }

    return up[u][0];
}

void solve()
{
    cin >> n;

    for (int i = 0; i < n; i ++) {
        LL x1, y1, x2, y2;
        cin >> x1 >> y1 >> x2 >> y2;
        Rect.push_back({x1, y1, x2, y2});
        arr.push_back(y1);
        arr.push_back(y2);
    }

    cin >> q;

    for (int i = 0; i < q; i ++) {
        LL x, y, r;
        cin >> x >> y >> r;
        arr.push_back(y);
        querys.push_back({x, y, r});
    }

    pre_solve();

    for (int i = 0; i < n; i ++) {
        int l = get_id(Rect[i].y_1);
        int r = get_id(Rect[i].y_2);

        events.push_back({Rect[i].x_1, l, r, i + 1, ENTER});
        events.push_back({Rect[i].x_2, l, r, i + 1, LEAVE});
    }

    for (int i = 0; i < q; i ++) {
        int pos = get_id(querys[i].y);
        events.push_back({querys[i].x, pos, pos, i + 1, QUERY});
    }

    SegTree tree(c);

    std::sort(events.begin(), events.end(), [](const Event &a, const Event &b) {
        if (a.x != b.x) {
            return a.x < b.x;
        }

        return a.type < b.type;
    });

    for (const auto &e : events) {
        int u = e.id;

        if (e.type == ENTER) {
            up[u][0] = tree.query(1, 1, c, e.l);

            for (int k = 1; k < LOG; k ++) {
                up[u][k] = up[up[u][k - 1]][k - 1];
            }

            tree.update(1, 1, c, e.l, e.r, u);
        }
        else if (e.type == LEAVE) {
            tree.update(1, 1, c, e.l, e.r, up[u][0]);
        }
        else {
            querys[u - 1].belong = tree.query(1, 1, c, e.l);
        }
    }

    for (int i = 0; i < q; i ++) {
        int res = solve_query(querys[i].belong, querys[i].x, querys[i].y, querys[i].r);

        if (res == 0) {
            cout << "*" << endl;
        }
        else {
            cout << res << endl;
        }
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

设 $K=2N+Q$，$B$ 为倍增表层数。事件排序、离散化以及所有线段树操作共耗时 $O(K\log K)$，构建倍增表和回答查询额外耗时 $O((N+Q)B)$，额外空间复杂度为 $O(K+NB)$。按 $B=O(\log(N+1))$ 选取层数时，总时间复杂度为 $O(K\log K)$，空间复杂度为 $O(K+N\log(N+1))$。代码取固定的 `LOG = 20`，覆盖题目上限。
