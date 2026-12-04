/* =========================================================
 * 算法母题（Algorithm 母题）栏目数据
 * 中央民族大学 2018-2023 算法设计题 26 道 → 12 个母题模板
 * 每个母题：母代码模板 + 真题变体拆解 + 其他考法押题
 * ========================================================= */
window.ALGO = {
  "title": "算法母题 · 母题模板与变体拆解",
  "subtitle": "把中央民族大学 2018–2023 年的 26 道算法设计题归纳成 12 个母题模板。每道真题都是某个母题的一种变体——先吃透母代码，再看题目是「换壳、换条件、还是换存储结构」变出来的，最后用同类考法押题补盲。",
  "stat": {
    "years": "2018–2023",
    "total": 26,
    "templates": 12,
    "chapters": ["线性表", "栈和队列", "二叉树", "图", "查找", "排序"]
  },
  "templates": [
    {
      "id": "merge-list",
      "name": "有序表归并（双指针）",
      "chapter": "线性表",
      "freq": "4 题 · 40 分",
      "years": [2018, 2020, 2021, 2021],
      "core": "两个有序表用双指针同步扫描，每次取较小者；结果递增就尾插、递减就头插；要求复用结点就不 malloc、要求去重就相等时只取一个。",
      "lc": { "items": [
        { "n": "21", "t": "合并两个有序链表", "d": "简单" },
        { "n": "88", "t": "合并两个有序数组", "d": "简单" },
        { "n": "83", "t": "删除排序链表中的重复元素", "d": "简单" }
      ], "note": "递增尾插→LC21/LC88 原题；去重分支→LC83；「递减头插」是民大特有变体，力扣无直接对应。" },
      "mother": "void Merge(LinkList A, LinkList B, LinkList &C) {\n    LNode *pa = A->next, *pb = B->next;\n    C = A;                       /* 复用 A 的头结点 */\n    LNode *r = C;                /* r 指向结果链表的当前尾 */\n    while (pa && pb) {\n        if (pa->data <= pb->data) { r->next = pa; pa = pa->next; }\n        else                      { r->next = pb; pb = pb->next; }\n        r = r->next;\n    }\n    r->next = pa ? pa : pb;      /* 接剩余段 */\n    B = NULL;                    /* B 已并入，避免二次释放 */\n}",
      "variants": [
        {
          "qid": "2018-三-1",
          "year": 2018,
          "stem": "两递增单链表归并为一个递减单链表（复用结点）",
          "how": "方向反转：递增变递减。母题尾插改成<b>头插</b>——每取一个较小结点都插到结果表头，先取的反而排在后面，最终得到递减序。",
          "code": "LNode *pa = A->next, *pb = B->next, *q;\nA->next = NULL;                  /* 头插法建递减表 */\nwhile (pa && pb) {\n    q = (pa->data <= pb->data) ? pa : pb;\n    /* 取下 q 后，q 所在链表的指针要后移 */\n    if (q == pa) pa = pa->next; else pb = pb->next;\n    q->next = A->next; A->next = q;   /* 头插 */\n}\n/* 剩余部分同样逐个头插 */"
        },
        {
          "qid": "2020-三-2",
          "year": 2020,
          "stem": "两个有序顺序表 A、B 合并成有序顺序表 C",
          "how": "换存储结构：链表 → 顺序表。指针遍历换成下标遍历 i/j/k，尾插换成 C.elem[k++]=...，需另开 C 的空间。",
          "code": "int i=0, j=0, k=0;\nC.length = A.length + B.length;\nC.elem = malloc(C.length * sizeof(ElemType));\nwhile (i < A.length && j < B.length)\n    C.elem[k++] = A.elem[i] <= B.elem[j] ? A.elem[i++] : B.elem[j++];\nwhile (i < A.length) C.elem[k++] = A.elem[i++];\nwhile (j < B.length) C.elem[k++] = B.elem[j++];"
        },
        {
          "qid": "2021-三-1",
          "year": 2021,
          "stem": "两递增有序链表合并为递增链表（复用空间、去重）",
          "how": "加约束：在母题基础上加「去重」。相等时只取一个（pa 或 pb 其一）并让另一个后移，避免重复值出现两次。",
          "code": "if (pa->data < pb->data)      { pc->next = pa; pc = pa; pa = pa->next; }\nelse if (pa->data > pb->data) { pc->next = pb; pc = pb; pb = pb->next; }\nelse { pc->next = pa; pc = pa; pa = pa->next; pb = pb->next; } /* 相等去重 */"
        },
        {
          "qid": "2018-三-2",
          "year": 2018,
          "stem": "只设尾指针的循环链表队列（置空/判空/入队/出队）",
          "how": "隐藏考法：归并的「尾插指针」思想，换成循环链表 + 只设 rear。入队=尾插、出队=删头，关键是出队到空时要 reset rear。"
        }
      ],
      "predict": [
        { "t": "求两个递增单链表的交集（去重），结果放回 A", "how": "双指针相等才保留：pa->data==pb->data 时写入结果并同时后移，否则小的后移。母题的相等分支改成「保留」而非「去重跳过」。" },
        { "t": "求两个递增单链表的并集（去重），结果存新表", "how": "与母题几乎一致，只在相等时取一个即可。注意结果链表不要复用 A 头结点以免污染。" },
        { "t": "归并两链表为递减并去重", "how": "头插 + 相等跳过，两个变体叠加。" }
      ]
    },
    {
      "id": "rec-count",
      "name": "二叉树递归计数/求值",
      "chapter": "二叉树",
      "freq": "4 题 · 40 分",
      "years": [2018, 2019, 2021, 2023],
      "core": "二叉树的计数类问题几乎都是同一套递归骨架：空树返回基准值，否则「处理根 + 递归左 + 递归右」。换掉判定条件和合并方式，就是一道新题。",
      "lc": { "items": [
        { "n": "104", "t": "二叉树的最大深度", "d": "简单" },
        { "n": "111", "t": "二叉树的最小深度", "d": "简单" },
        { "n": "222", "t": "完全二叉树的节点个数", "d": "简单" }
      ], "note": "「递归计数」母题是力扣 Easy 二叉树题的总骨架：求深度/求结点数都是空树返回基准 + 左右递归合并，只是合并方式不同（max / sum）。" },
      "mother": "int Rec(BiTree T) {\n    if (T == NULL) return 0;               /* 空树基准 */\n    /* 根的处理（判叶子 / 判条件） */\n    if (T->lchild == NULL && T->rchild == NULL)\n        return 1;                          /* 叶子贡献 1 */\n    return Rec(T->lchild) + Rec(T->rchild); /* 左右递归合并 */\n}",
      "variants": [
        {
          "qid": "2019-三-1",
          "year": 2019,
          "stem": "统计度为 0（叶子）结点个数",
          "how": "母题本体。判定=左右孩子都空，贡献 1。",
          "code": "if (T == NULL) return 0;\nif (!T->lchild && !T->rchild) return 1;\nreturn Leaves(T->lchild) + Leaves(T->rchild);"
        },
        {
          "qid": "2021-三-3",
          "year": 2021,
          "stem": "统计叶子结点个数（与 2019 完全同型）",
          "how": "原题重复，母题原样复用。说明「求叶子数」是民大最爱返场的送分题。"
        },
        {
          "qid": "2018-三-3",
          "year": 2018,
          "stem": "计算结点总数 + 先序遍历把结点存入链表",
          "how": "两问拼接。计数=母题去掉叶子判断、每结点贡献 1；存链表=把「访问」动作替换成尾插建表，遍历次序换成先序。",
          "code": "int Count(BiTree T){ return T ? 1 + Count(T->lchild) + Count(T->rchild) : 0; }\nvoid PreToList(BiTree T, LinkList &L, LNode *&tail){\n    if(!T) return;\n    LNode *s = malloc(sizeof(LNode)); s->data = T->data; s->next = NULL;\n    tail->next = s; tail = s;           /* 尾插保先序 */\n    PreToList(T->lchild, L, tail); PreToList(T->rchild, L, tail);\n}"
        },
        {
          "qid": "2023-三-4",
          "year": 2023,
          "stem": "二叉排序树中求所有 ≤ X 的结点平均值",
          "how": "计数换求值：累计 sum 与 cnt。利用 BST 中序递增，遍历到第一个 >X 的结点即剪枝停止，复杂度从 O(n) 降到 O(h+k)。",
          "code": "void Traverse(BiTree T, int X){\n    if(!T) return;\n    Traverse(T->lchild, X);\n    if(T->data <= X){ sum += T->data; cnt++; }\n    else return;                        /* 中序递增，可剪枝 */\n    Traverse(T->rchild, X);\n}"
        }
      ],
      "predict": [
        { "t": "求度为 1 的结点个数", "how": "判定条件改成「左右孩子恰有一个为空」，贡献 1，其余骨架不变。" },
        { "t": "求度为 2 的结点个数", "how": "判定条件改成「左右孩子都不为空」，或直接套 n0=n2+1 用叶子数反推。" },
        { "t": "求二叉树高度 / 求最大最小值", "how": "合并方式换成 max，贡献换成 1+max(l,r)；求最值换成取 min/max。" }
      ]
    },
    {
      "id": "bst-check",
      "name": "二叉排序树判定（中序有序）",
      "chapter": "二叉树",
      "freq": "2 题 · 20 分",
      "years": [2020, 2023],
      "core": "二叉排序树的中序序列严格递增。判定类题 = 中序遍历 + 维护一个「前驱值/前驱结点」，检查当前值是否严格大于前驱。",
      "lc": { "items": [
        { "n": "98", "t": "验证二叉搜索树", "d": "中等" },
        { "n": "230", "t": "二叉搜索树中第K小的元素", "d": "中等" },
        { "n": "938", "t": "二叉搜索树的范围和", "d": "简单" }
      ], "note": "BST 判定 → LC98 原题（中序严格递增 or 区间法）；「≤X 求和」→ LC938 思路一致（利用中序递增剪枝）。" },
      "mother": "int prev = INT_MIN;                  /* 中序前驱值 */\nint IsBST(BiTree T) {\n    if (T == NULL) return 1;\n    if (!IsBST(T->lchild)) return 0;\n    if (T->data <= prev) return 0;      /* 必须严格递增 */\n    prev = T->data;\n    return IsBST(T->rchild);\n}",
      "variants": [
        {
          "qid": "2020-三-4",
          "year": 2020,
          "stem": "判断一棵二叉树是否为二叉排序树",
          "how": "母题本体，中序 + 前驱值比较。也可用区间法：递归传 low/high，子树值必须在开区间内。"
        },
        {
          "qid": "2023-三-4",
          "year": 2023,
          "stem": "BST 中求 ≤ X 结点平均值",
          "how": "同一母题的另一分支：不判真假，而是利用「中序递增」这个性质做剪枝求和。判定题变计算题。"
        }
      ],
      "predict": [
        { "t": "判断两棵二叉树是否镜像（对称）", "how": "不是中序，改用双指针同步递归：p 往左时 q 往右，比较两结点值是否相等。" },
        { "t": "求二叉排序树第 K 小的元素", "how": "中序计数，访问到第 K 个结点即返回；或记录每个子树结点数后二分。" }
      ]
    },
    {
      "id": "link-traverse",
      "name": "单链表一趟遍历求值",
      "chapter": "线性表",
      "freq": "2 题 · 20 分",
      "years": [2019, 2022],
      "core": "单链表「一趟扫描 + 维护变量」的母题：工作指针 p 从头走到尾，用一个累加/极值变量记录结果。换掉变量更新规则就是新题。",
      "lc": { "items": [
        { "n": "876", "t": "链表的中间结点", "d": "简单" },
        { "n": "1290", "t": "二进制链表转整数", "d": "简单" }
      ], "note": "「一趟遍历求值」是链表基础送分题，力扣多包装成具体场景；求最值/计数/求和骨架相同，力扣无逐字对应，属教材基本功。" },
      "mother": "int Travel(LinkList L) {\n    LNode *p = L->next;                 /* 带头结点：跳过空头 */\n    int res = 0;\n    while (p != NULL) {\n        /* 更新 res：计数 / 求最值 / 求和 */\n        res += 1;                       /* 或比较大小 */\n        p = p->next;\n    }\n    return res;\n}",
      "variants": [
        {
          "qid": "2019-三-5",
          "year": 2019,
          "stem": "一趟遍历求单链表值最大的结点",
          "how": "变量换成极值指针 pmax：先令 pmax=首结点，遍历中比大小更新。",
          "code": "LNode *pmax = L->next, *p = L->next->next;\nwhile (p) { if (p->data > pmax->data) pmax = p; p = p->next; }\nreturn pmax->data;"
        },
        {
          "qid": "2022-三-2",
          "year": 2022,
          "stem": "统计带头结点单链表中值为 x 的结点个数",
          "how": "变量换成计数器 count，更新规则换成「if(data==x) count++」。"
        }
      ],
      "predict": [
        { "t": "求链表所有结点之和 / 平均值", "how": "累加 sum，最后除长度；可一趟同时统计长度。" },
        { "t": "删除链表中最大值结点", "how": "遍历时记 max 及其前驱 preMax，找到后 preMax->next = max->next; free(max)。" }
      ]
    },
    {
      "id": "seq-del",
      "name": "顺序表删除/插入（下标移动）",
      "chapter": "线性表",
      "freq": "3 题 · 30 分",
      "years": [2020, 2022],
      "core": "顺序表插入/删除的核心是「移动元素 + 维护 length」。删除用计数前移 O(n)，有序插入从后往前找位 O(n)。",
      "lc": { "items": [
        { "n": "27", "t": "移除元素", "d": "简单" },
        { "n": "26", "t": "删除有序数组中的重复项", "d": "简单" },
        { "n": "41", "t": "缺失的第一个正数", "d": "困难" }
      ], "note": "删除值为 e → LC27 原题（双指针前移，完全同思路）；「找未出现负整数」→ LC41 同源（值域映射），只是民大限定负整数 + 返回最大负整数。" },
      "mother": "void DeleteX(SqList &L, ElemType e) {\n    int k = 0;                          /* 保留元素个数 */\n    for (int i = 0; i < L.length; i++)\n        if (L.elem[i] != e)\n            L.elem[k++] = L.elem[i];    /* 前移 */\n    L.length = k;\n}",
      "variants": [
        {
          "qid": "2022-三-1",
          "year": 2022,
          "stem": "从顺序表删除值为 e 的所有元素（高效率）",
          "how": "母题本体，计数前移 O(n)，优于逐个删除的 O(n²)。"
        },
        {
          "qid": "2020-三-1",
          "year": 2020,
          "stem": "有序顺序表中插入元素 e 保持递增",
          "how": "同结构反操作：从表尾往前找，比 e 大的后移，找到位置写入 e，length++。",
          "code": "int i = L.length - 1;\nwhile (i >= 0 && L.elem[i] > e) { L.elem[i+1] = L.elem[i]; i--; }\nL.elem[i+1] = e; L.length++;"
        },
        {
          "qid": "2023-三-2",
          "year": 2023,
          "stem": "数组（负整数）中找未出现的最大负整数",
          "how": "同一「下标映射」思想换壳：值域 ≤ m 用标记数组 flag[k] 记录 -k 是否出现，从 k=1 扫到 m 找第一个未标记的，返回 -k。",
          "code": "char *flag = calloc(m+2, 1);\nfor(i=0;i<n;i++){ int k=-a[i]; if(k>=1&&k<=m) flag[k]=1; }\nfor(k=1;k<=m;k++) if(!flag[k]) return -k;\nreturn -(m+1);"
        }
      ],
      "predict": [
        { "t": "顺序表去重（有序表删除重复元素）", "how": "双指针：i 扫、j 写，相邻不相等才保留；有序时 O(n)。" },
        { "t": "删除顺序表中所有介于 s 与 t 之间的元素", "how": "母题删除条件的变形：if(elem[i]<s || elem[i]>t) 保留，其余前移。" }
      ]
    },
    {
      "id": "graph-dfs",
      "name": "图的深度优先搜索 DFS",
      "chapter": "图",
      "freq": "3 题 · 30 分",
      "years": [2020, 2021],
      "core": "DFS 有递归与非递归两版：递归版「访问 + 递归未访问邻接点」；非递归版用栈模拟。都依赖 visited 数组去重，外层循环保证非连通图全覆盖。",
      "lc": { "items": [
        { "n": "743", "t": "网络延迟时间", "d": "中等" },
        { "n": "1971", "t": "寻找图中是否存在路径", "d": "简单" },
        { "n": "200", "t": "岛屿数量", "d": "中等" }
      ], "note": "DFS 遍历 → LC1971/LC200 思路（连通性、连通分量）；「单源最短路」→ LC743 的 Dijkstra（民大 2018 考的是教材版 Dijkstra，比力扣更偏手写底层）。" },
      "mother": "void DFS(ALGraph G, int v, int visited[]) {\n    visited[v] = 1; visit(G, v);\n    for (ArcNode *p = G.vertices[v].firstarc; p; p = p->nextarc)\n        if (!visited[p->adjvex]) DFS(G, p->adjvex, visited);\n}\nvoid DFSTraverse(ALGraph G) {\n    int visited[MAXV] = {0};\n    for (int v = 0; v < G.vexnum; v++)\n        if (!visited[v]) DFS(G, v, visited);\n}",
      "variants": [
        {
          "qid": "2020-三-3",
          "year": 2020,
          "stem": "深度优先搜索算法（邻接表）",
          "how": "母题本体，递归版，外层 DFSTraverse 保证非连通图也遍历全。"
        },
        {
          "qid": "2021-三-4",
          "year": 2021,
          "stem": "从顶点 v 出发的非递归深度优先遍历",
          "how": "递归换栈：用显式栈模拟，出栈时访问并把未访问邻接点压栈。",
          "code": "Push(s, v);\nwhile (!StackEmpty(s)) {\n    Pop(s, k);\n    if (!visited[k]) {\n        visited[k] = 1; visit(k);\n        for (w = 第一个邻接点; w >= 0; w = 下一邻接点)\n            if (!visited[w]) Push(s, w);\n    }\n}"
        },
        {
          "qid": "2018-三-4",
          "year": 2018,
          "stem": "求某结点到其他各结点的最短路径",
          "how": "从遍历升级到最短路：Dijkstra，用 dist[] 累加距离、S[] 标记已确定、path[] 记前驱，每轮选未确定的最小 dist 顶点松弛。"
        }
      ],
      "predict": [
        { "t": "图的广度优先搜索 BFS", "how": "DFS 的「栈」换成「队列」，访问顺序从深度优先变层次优先。" },
        { "t": "判断图是否连通 / 求连通分量个数", "how": "外层循环里每启动一次 DFS 计数 +1，最终计数即连通分量数。" },
        { "t": "判断图是否有环", "how": "DFS 回边判定，或拓扑排序无法全部输出即含环。" }
      ]
    },
    {
      "id": "kth-select",
      "name": "第 K 大元素（快速选择）",
      "chapter": "排序",
      "freq": "2 题 · 20 分",
      "years": [2020, 2023],
      "core": "第 K 大 = 升序第 n-K 个。用快速排序的划分：每趟枢轴就位，判断目标在哪一侧，只递归那一侧，平均 O(n)。",
      "lc": { "items": [
        { "n": "215", "t": "数组中的第K个最大元素", "d": "中等" },
        { "n": "347", "t": "前 K 个高频元素", "d": "中等" }
      ], "note": "LC215 与民大 2020/2023「找第K大」完全同题，快速选择就是标准 O(n) 解；LC347 是其「前K个」推广（可用堆）。" },
      "mother": "int KthLargest(int a[], int n, int k) {\n    int low = 0, high = n-1, target = n - k;\n    while (low <= high) {\n        int i = low, j = high, pivot = a[low];\n        while (i < j) {\n            while (i < j && a[j] >= pivot) j--; a[i] = a[j];\n            while (i < j && a[i] <= pivot) i++; a[j] = a[i];\n        }\n        a[i] = pivot;\n        if (i == target) return a[i];\n        else if (i < target) low = i + 1;\n        else high = i - 1;\n    }\n    return -1;\n}",
      "variants": [
        {
          "qid": "2020-三-5",
          "year": 2020,
          "stem": "找出数组中第 K 大的元素",
          "how": "母题本体，快速选择。注意第 K 大对应升序第 n-K 个。"
        },
        {
          "qid": "2023-三-3",
          "year": 2023,
          "stem": "无序顺序表中找第 K 大的数值",
          "how": "同题换「数组」表述为「顺序表」，算法完全一致，属高频重复返场题。"
        }
      ],
      "predict": [
        { "t": "求前 K 小的元素 / 最小的 K 个数", "how": "同理取升序第 K 个后整体划分，或维护容量 K 的大根堆。" },
        { "t": "求中位数", "how": "第 K 大的特例 K=(n+1)/2，快速选择一步到位。" }
      ]
    },
    {
      "id": "binary-search-rec",
      "name": "折半查找（递归/非递归）",
      "chapter": "查找",
      "freq": "2 题 · 20 分",
      "years": [2019],
      "core": "折半查找：每趟比较 mid，相等返回，比 key 大查左半、小查右半，区间为空返回失败。要求顺序存储 + 有序。",
      "lc": { "items": [
        { "n": "704", "t": "二分查找", "d": "简单" },
        { "n": "35", "t": "搜索插入位置", "d": "简单" }
      ], "note": "LC704 是折半查找的最简原题（对应民大 2019 递归版）；LC35 是「找插入位置」的推广。民大重点考递归写法，力扣默认迭代写法。" },
      "mother": "int BinSrch(int r[], int k, int low, int high) {\n    if (low > high) return 0;           /* 失败 */\n    int mid = (low + high) / 2;\n    if (r[mid] == k) return mid;\n    else if (r[mid] > k) return BinSrch(r, k, low, mid-1);\n    else                 return BinSrch(r, k, mid+1, high);\n}",
      "variants": [
        {
          "qid": "2019-三-3",
          "year": 2019,
          "stem": "写出折半查找的递归算法",
          "how": "母题本体，递归版。区间上下界 low/high 作为递归参数，注意失败返回 0 与下标冲突的处理。"
        },
        {
          "qid": "2023-三-3",
          "year": 2023,
          "stem": "无序顺序表中找第 K 大",
          "how": "「查找」章的另一分支：有序结构（折半）换成无序 + 快排划分思想（快速选择），说明查找题的「二分」与「分治」两条线。" 
        }
      ],
      "predict": [
        { "t": "折半查找的非递归实现", "how": "递归换 while(low<=high) 循环，mid 更新同样逻辑，面试常考。" },
        { "t": "在有序表中插入并保持有序", "how": "用折半定位插入位置，再整体后移，比较次数 O(log n)、移动 O(n)。" }
      ]
    },
    {
      "id": "stack-palindrome",
      "name": "栈应用：回文判定",
      "chapter": "栈和队列",
      "freq": "2 题 · 20 分",
      "years": [2019],
      "core": "栈的经典应用：利用「后进先出」把前半段压栈，再与后半段顺序比对，即判断是否回文/对称。",
      "lc": { "items": [
        { "n": "234", "t": "回文链表", "d": "简单" },
        { "n": "20", "t": "有效的括号", "d": "简单" }
      ], "note": "回文判定 → LC234 同思路（力扣用快慢指针+反转，真题用字符串+栈更贴近教材）；「括号匹配」→ LC20 是栈的最高频原题。" },
      "mother": "int IsHuiwen(char *t) {\n    SeqStack s; InitStack(&s);\n    int len = strlen(t), i;\n    for (i = 0; i < len/2; i++) Push(&s, t[i]);   /* 前一半入栈 */\n    if (len % 2) i++;                             /* 奇数跳过中间 */\n    while (!StackEmpty(&s)) {\n        char ch; Pop(&s, &ch);\n        if (ch != t[i]) return 0;\n        i++;\n    }\n    return 1;\n}",
      "variants": [
        {
          "qid": "2019-三-4",
          "year": 2019,
          "stem": "判定字符串向量是否为回文（提示用栈）",
          "how": "母题本体。奇数长度跳过中间字符，出栈与后半段逐一比对。"
        },
        {
          "qid": "2021-三-2",
          "year": 2021,
          "stem": "双端循环队列（从队尾删除 + 从队头插入）",
          "how": "栈的「一端进出」推广到队列「两端都可插删」：front/rear 两指针，队头插入 front 前移、队尾删除 rear 前移，都要做取模绕回。"
        }
      ],
      "predict": [
        { "t": "括号匹配检验", "how": "遇左括号入栈，遇右括号与栈顶匹配则出栈，最后栈空且无多余右括号即合法。" },
        { "t": "中缀转后缀 / 表达式求值", "how": "运算符优先级用栈管理，是栈的最高频进阶考法。" }
      ]
    },
    {
      "id": "tree-mirror",
      "name": "二叉树递归变换（交换子女）",
      "chapter": "二叉树",
      "freq": "1 题 · 10 分",
      "years": [2022],
      "core": "「递归变换」母题：先递归处理子树，再在根上做一次操作（交换指针/修改值）。与「递归计数」的区别在于它不返回值、直接修改结构。",
      "lc": { "items": [
        { "n": "226", "t": "翻转二叉树", "d": "简单" },
        { "n": "101", "t": "对称二叉树", "d": "简单" }
      ], "note": "交换左右子女 → LC226 完全原题（民大 2022 就是这道）；「判断是否镜像」→ LC101 是其判定版。" },
      "mother": "void Reflect(BiTree T) {\n    if (T == NULL) return;\n    Reflect(T->lchild);\n    Reflect(T->rchild);\n    BiTree p = T->lchild;               /* 交换根的左右子女 */\n    T->lchild = T->rchild;\n    T->rchild = p;\n}",
      "variants": [
        {
          "qid": "2022-三-3",
          "year": 2022,
          "stem": "交换二叉树中每个结点的两个子女",
          "how": "母题本体。先递归（或先交换再递归），最后交换 T 的左右孩子指针。"
        }
      ],
      "predict": [
        { "t": "求二叉树的镜像", "how": "同「交换子女」，即翻转二叉树（LeetCode 226 原题）。" },
        { "t": "判断两棵树是否互为镜像", "how": "双指针同步递归：p 左对应 q 右、p 右对应 q 左，值相等则镜像。" }
      ]
    },
    {
      "id": "link-sort",
      "name": "链表上的排序（简单选择）",
      "chapter": "排序",
      "freq": "1 题 · 10 分",
      "years": [2022],
      "core": "把顺序表排序搬到链表：每趟在未排序部分找最小结点，与当前结点交换。链表交换指针麻烦，通常交换数据域。",
      "lc": { "items": [
        { "n": "148", "t": "排序链表", "d": "中等" },
        { "n": "147", "t": "对链表进行插入排序", "d": "中等" }
      ], "note": "力扣 LC148 用归并排序、LC147 用插入排序；民大 2022 考的是「简单选择排序」，力扣无直接对应，但同为链表排序，可对照练习手写遍历交换。" },
      "mother": "void LinkSelectSort(LinkList head) {\n    LNode *p = head->next;\n    while (p) {\n        LNode *q = p->next, *r = p;     /* r 指向最小结点 */\n        while (q) {\n            if (q->data < r->data) r = q;\n            q = q->next;\n        }\n        if (r != p) { ElemType t = r->data; r->data = p->data; p->data = t; }\n        p = p->next;\n    }\n}",
      "variants": [
        {
          "qid": "2022-三-4",
          "year": 2022,
          "stem": "以单链表为存储结构实现简单选择排序",
          "how": "母题本体，交换数据域而非指针。时间 O(n²)、不稳定。"
        }
      ],
      "predict": [
        { "t": "链表上的插入排序", "how": "已排序链表中找插入位置，逐个摘结点插入；链表插入 O(1) 是其优势。" },
        { "t": "链表归并排序", "how": "用快慢指针找中点分成两半，各自排序后归并，时间 O(n log n)。" }
      ]
    },
    {
      "id": "count-array",
      "name": "计数数组（值域映射）",
      "chapter": "线性表",
      "freq": "2 题 · 20 分",
      "years": [2023, 2023],
      "core": "题目给「值 ≤ n」等值域限制时，用计数/标记数组把时间从 O(n²) 降到 O(n)，空间 O(值域)。这是近年最偏爱的新题型。",
      "lc": { "items": [
        { "n": "41", "t": "缺失的第一个正数", "d": "困难" },
        { "n": "442", "t": "数组中重复的数据", "d": "中等" },
        { "n": "448", "t": "找到所有数组中消失的数字", "d": "简单" }
      ], "note": "值域映射/原地哈希是力扣「数组值域题」的核心套路：LC41/442/448 都靠「把值归位到下标」实现 O(n)；民大 2023 两道都属此类。" },
      "mother": "int cnt[n+1] = {0};\nfor (p = L->next; p; p = p->next) cnt[p->data]++;  /* 第一遍计数 */\n/* 第二遍按计数决定保留/删除/查询 */",
      "variants": [
        {
          "qid": "2023-三-1",
          "year": 2023,
          "stem": "链表仅保留每个值第二次出现的结点（值 ≤ n）",
          "how": "两遍扫描：第一遍 cnt[] 统计每个值出现次数，第二遍 seen[] 累计当前是第几次，是第 2 次则保留、否则删除。",
          "code": "for (i = 0; i <= n; i++) cnt[i] = seen[i] = 0;\nfor (p = L->next; p; p = p->next) cnt[p->data]++;\nLNode *pre = L; p = L->next;\nwhile (p) {\n    seen[p->data]++;\n    if (seen[p->data] == 2) { pre = p; p = p->next; }\n    else { pre->next = p->next; free(p); p = pre->next; }\n}"
        },
        {
          "qid": "2023-三-2",
          "year": 2023,
          "stem": "找数组中未出现的最大负整数（|值| ≤ m）",
          "how": "同值域映射：flag[k] 标记 -k 是否出现，从 k=1 扫到 m 找第一个未出现的，返回 -k；全出现则返回 -(m+1)。"
        }
      ],
      "predict": [
        { "t": "找第一个未出现的正整数", "how": "值域 ≤ n 时原地哈希（把值归位到下标），找第一个下标不等于值的位置。" },
        { "t": "数组去重 / 计数排序", "how": "值域有限时计数数组天然支持去重和 O(n) 排序（计数排序）。" }
      ]
    }
  ]
};
