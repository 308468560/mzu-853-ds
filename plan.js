/* 冲刺提分计划：按 90 → 120 → 150 三段渐进，模板含可展开代码 */
window.PLAN = {
  "title": "渐进式提分计划",
  "subtitle": "按「90 保底 → 120 稳妥 → 150 满分」三段冲刺，每段都有明确的取舍与每日安排。分值结构：选择题 20×3=60 分、算法设计题 4-5×10=40-50 分、解答题 4-5×10=40-50 分。点击「查看代码」展开手写模板。",
  "tiers": [
    {
      "id": "t90",
      "score": "90 分",
      "label": "保底冲刺",
      "days": "3 天",
      "target": "选择题 52 / 60 · 大题 38 / 90",
      "idea": "选择题刷到接近满分当底座（性价比最高），大题只背高频模板、不贪难题。",
      "choice": [
        { "ch": "栈和队列", "items": ["出栈序列合法性", "循环队列元素个数 / 判满判空"] },
        { "ch": "线性表", "items": ["存储密度", "插入删除移动次数", "链表指针操作"] },
        { "ch": "树", "items": ["结点数公式", "完全 / 满二叉树", "AVL 四种旋转", "哈夫曼定义"] },
        { "ch": "图", "items": ["度数 / 边数计算", "DFS≈先序", "邻接矩阵性质"] }
      ],
      "templates": [
        { "name": "单链表逆置（头插法就地）", "note": "复用原结点，O(n)", "code": "void Reverse(LinkList L) {            // L 为带头结点单链表\n    LNode *p = L->next, *q;\n    L->next = NULL;                    // 先断开头结点\n    while (p) {\n        q = p->next;                   // 保存后继\n        p->next = L->next;             // 头插\n        L->next = p;\n        p = q;\n    }\n}" },
        { "name": "两递增单链表合并（尾插）", "note": "去重 / 递减是变体", "code": "void Merge(LinkList A, LinkList B, LinkList C) {\n    LNode *p = A->next, *q = B->next, *r = C, *s;\n    while (p && q) {\n        if (p->data <= q->data) { s = p; p = p->next; }\n        else { s = q; q = q->next; }\n        r->next = s; r = s;            // 尾插\n    }\n    r->next = p ? p : q;               // 接剩余段\n    A->next = B->next = NULL;\n}" },
        { "name": "顺序表删除值为 x 的所有元素", "note": "计数法 O(n)", "code": "void DelX(SqList *&L, ElemType x) {\n    int k = 0, i;                      // k 记录不等于 x 的元素个数\n    for (i = 0; i < L->length; i++)\n        if (L->data[i] != x) {\n            L->data[k] = L->data[i];   // 前移\n            k++;\n        }\n    L->length = k;\n}" },
        { "name": "二叉树中序遍历 + 求叶子数", "note": "递归模板", "code": "void InOrder(BiTNode *b) {\n    if (b) {\n        InOrder(b->lchild);\n        visit(b);                       // 访问结点\n        InOrder(b->rchild);\n    }\n}\nvoid CountLeaf(BiTNode *b, int &n) {\n    if (!b) return;\n    if (!b->lchild && !b->rchild) n++;  // 叶子\n    CountLeaf(b->lchild, n);\n    CountLeaf(b->rchild, n);\n}" },
        { "name": "先序 + 中序还原二叉树", "note": "手推题", "code": "① 先序第一个是根；\n② 在中序里找到根，左边是左子树、右边是右子树；\n③ 对左右子树递归重复；\n④ 后序 = 左子树后序 + 右子树后序 + 根。" },
        { "name": "折半 ASL + 哈希 ASL", "note": "手推题，成功/失败都算", "code": "折半：画判定树，成功 ASL = Σ(结点层数)/n，失败 ASL = Σ(空指针层数)/(n+1)。\n哈希（线性探测）：按 H(key)=key%p 逐个插入，冲突后移；ASL成功 = Σ比较次数/n。\n哈希（链地址）：同地址挂链表，ASL成功 = Σ(结点在其链表中的位置)/n。" },
        { "name": "哈夫曼 WPL + 编码", "note": "手推题", "code": "① 每次取两个最小权值合并成新结点，直到只剩一棵树；\n② WPL = Σ(叶子权值 × 路径长度) = 所有非叶结点权值之和；\n③ 编码：左 0 右 1，从根到叶子读出编码。" }
      ],
      "skip": ["图算法设计题（DFS/BFS/判环）", "排序算法设计题（单链表选择排序）", "综合应用题（2024 起新增）", "外部排序", "文件组织"],
      "steps": [
        { "day": "Day 1", "title": "选择题四章", "desc": "用考纲导航刷树 / 图 / 栈队列 / 线性表的概念 + 计算题。" },
        { "day": "Day 2", "title": "选择题收尾 + 线性表模板", "desc": "扫完剩余 5 章选择题，背链表 / 顺序表大题模板。" },
        { "day": "Day 3", "title": "树 / 查找 / 排序模板 + 刷真题", "desc": "背树、折半哈希 ASL、排序稳定性，用真题串讲刷线性表和树。" }
      ]
    },
    {
      "id": "t120",
      "score": "120 分",
      "label": "稳妥提分",
      "days": "5-7 天",
      "target": "选择题 58 / 60 · 大题 62 / 90",
      "idea": "大题全面覆盖高频考点，选择题接近满分，在 90 分基础上补齐图 / 查找 / 排序的大题。",
      "choice": [
        { "ch": "收尾全 9 章", "items": ["数组矩阵下标公式", "绪论复杂度", "串 KMP next/nextval"] }
      ],
      "templates": [
        { "name": "图 DFS / BFS（邻接表）", "note": "visited 数组", "code": "int visited[MAXV] = {0};\nvoid DFS(ALGraph *G, int v) {\n    visited[v] = 1; visit(v);\n    ArcNode *p = G->adjlist[v].firstarc;\n    while (p) {\n        if (!visited[p->adjvex]) DFS(G, p->adjvex);\n        p = p->nextarc;\n    }\n}\n// BFS：用队列，出队访问并把它未访问的邻接点全部入队" },
        { "name": "Dijkstra / 拓扑 / 关键路径", "note": "手推题", "code": "Dijkstra：dist[] 从源出发，每轮选未确定的最小 dist 顶点加入 S，再松弛其邻接点。\n拓扑：反复输出入度为 0 的顶点并删其出边；全部输出则无环，否则有环。\n关键路径：ve 前推取 max（源到顶点），vl 回推取 min（汇点回退）；ve==vl 的顶点在关键路径上。" },
        { "name": "二叉排序树插入 / 查找", "note": "递归返回指针", "code": "BSTNode *InsertBST(BSTNode *bt, KeyType k) {\n    if (!bt) {\n        bt = (BSTNode *)malloc(sizeof(BSTNode));\n        bt->key = k; bt->lchild = bt->rchild = NULL;\n    } else if (k < bt->key) bt->lchild = InsertBST(bt->lchild, k);\n    else if (k > bt->key) bt->rchild = InsertBST(bt->rchild, k);\n    return bt;\n}" },
        { "name": "排序各算法一趟结果", "note": "稳定性 + 归位", "code": "稳定：直接插入 / 折半插入 / 冒泡 / 二路归并 / 基数。\n不稳定：希尔 / 快速 / 简单选择 / 堆。\n一趟能归位：冒泡 / 简单选择 / 快速 / 堆；不能：插入 / 希尔 / 归并 / 基数。" }
      ],
      "skip": ["综合应用题（2024 起新增）", "外部排序", "文件组织", "边角冷门点（B 树插入删除、线索构造、静态链表细节）"],
      "steps": [
        { "day": "Day 1-2", "title": "选择题全 9 章过一遍", "desc": "目标错 2 题以内，扫清小题盲点。" },
        { "day": "Day 3", "title": "线性表 + 树 大题模板", "desc": "链表 / 顺序表 / 遍历 / 序列还原 / 哈夫曼。" },
        { "day": "Day 4", "title": "图解答题 + 查找解答题", "desc": "Dijkstra / 拓扑 / 关键路径 + 折半哈希 ASL。" },
        { "day": "Day 5", "title": "排序解答题 + 图算法题", "desc": "各排序一趟结果 + DFS/BFS 代码，最后刷题收口。" }
      ]
    },
    {
      "id": "t150",
      "score": "150 分",
      "label": "冲刺满分",
      "days": "10 天+",
      "target": "选择题 60 / 60 · 大题 90 / 90",
      "idea": "不留死角，吃透边角考点和易错点，所有 58 个考点全过一遍。",
      "choice": [
        { "ch": "边角考点", "items": ["B 树插入删除", "线索二叉树构造", "广义表细节", "静态链表", "双端队列", "串的存储"] }
      ],
      "templates": [
        { "name": "快速排序一次划分", "note": "partition 模板", "code": "int Partition(int a[], int s, int t) {\n    int i = s, j = t, tmp = a[i];\n    while (i < j) {\n        while (j > i && a[j] >= tmp) j--;\n        a[i] = a[j];\n        while (i < j && a[i] <= tmp) i++;\n        a[j] = a[i];\n    }\n    a[i] = tmp;\n    return i;\n}" },
        { "name": "B 树 / B+ 树基本操作", "note": "手推题", "code": "m 阶 B 树：每个结点最多 m-1 个关键字、至少 ⌈m/2⌉-1 个（根除外）。\n插入：关键字数达 m 则分裂，中间关键字上提到父结点。\n删除：借兄弟 / 与父合并；B+ 树叶结点含全部关键字且用链连接。" },
        { "name": "中序线索化", "note": "ltag/rtag", "code": "void Thread(BiTNode *p, BiTNode *&pre) {\n    if (!p) return;\n    Thread(p->lchild, pre);\n    if (!p->lchild) { p->lchild = pre; p->ltag = 1; }\n    if (pre && !pre->rchild) { pre->rchild = p; pre->rtag = 1; }\n    pre = p;\n    Thread(p->rchild, pre);\n}" },
        { "name": "森林 ↔ 二叉树转换", "note": "孩子兄弟表示", "code": "孩子兄弟表示：左孩子指针指向第一个孩子，右兄弟指针指向下一个兄弟。\n森林转二叉树：每棵树先转二叉，再把各树的根作为右兄弟相连。\n先根遍历 ↔ 先序，后根遍历 ↔ 中序。" }
      ],
      "skip": ["外部排序", "文件组织（考纲外，仅此两项）"],
      "steps": [
        { "day": "Day 1-4", "title": "选择题 + 大题全覆盖", "desc": "按章节顺序吃透核心考点与模板。" },
        { "day": "Day 5-7", "title": "边角考点 + 综合应用题", "desc": "B 树 / 线索 / 广义表 / 静态链表 + 2024 起综合题。" },
        { "day": "Day 8-10", "title": "全真题 + 押题查漏", "desc": "真题串讲 + 押题全刷，错题清零。" }
      ]
    }
  ]
};
