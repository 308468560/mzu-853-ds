/* 必背模板：各章抽象数据结构定义 + 常用基础操作 + 考频分析（依据民大 2018-2023 真题统计） */
window.TPL = [
{ ch: "线性表", level: 5,
  freq: { sel: 14, solve: 2, algo: 9, algoYears: "2018~2023 每年 1~2 道", desc: "算法设计题第一大户：链表操作六年全覆盖，顺序表穿插考察" },
  structs: [
   { name: "顺序表（考插删、扩容、逆置）", code: "#define LIST_INIT_SIZE 100\ntypedef struct {\n    ElemType *elem;      /* 存储空间基址 */\n    int length;          /* 当前长度 */\n    int listsize;        /* 当前容量 */\n} SqList;" },
   { name: "单链表（考遍历、去重、合并、排序）", code: "typedef struct LNode {\n    ElemType data;\n    struct LNode *next;\n} LNode, *LinkList;" },
   { name: "双向链表（考插删指针修改）", code: "typedef struct DuLNode {\n    ElemType data;\n    struct DuLNode *prior, *next;\n} DuLNode, *DuLinkList;" }
  ],
  ops: [
   { name: "申请新结点", code: "LNode *BuyNode(ElemType x) {\n    LNode *s = (LNode *)malloc(sizeof(LNode));\n    s->data = x; s->next = NULL;\n    return s;\n}" },
   { name: "在 p 之后插入结点 s", code: "void InsertAfter(LNode *p, LNode *s) {\n    s->next = p->next;\n    p->next = s;\n}" },
   { name: "摘下 p 的后继并返回（删除核心）", code: "LNode *DetachAfter(LNode *p) {\n    LNode *q = p->next;\n    if (q) p->next = q->next;\n    return q;      /* 调用方负责 free(q) */\n}" },
   { name: "尾插法建表（顺序不乱）", code: "LinkList CreateTail(ElemType a[], int n) {\n    LinkList L = (LNode *)malloc(sizeof(LNode));\n    LNode *r = L, *s;                    /* r 永远指向尾结点 */\n    for (int i = 0; i < n; i++) {\n        s = BuyNode(a[i]); r->next = s; r = s;\n    }\n    r->next = NULL;\n    return L;\n}" },
   { name: "顺序表第 i 位插入（平均移 (n+1)/2）", code: "int ListInsert(SqList &L, int i, ElemType x) {\n    if (i < 1 || i > L.length + 1) return 0;\n    if (L.length >= L.listsize)          /* 满则扩容 */\n        L.elem = (ElemType *)realloc(L.elem, (L.listsize + 10) * sizeof(ElemType));\n    for (int j = L.length; j >= i; j--)  /* 后移 */\n        L.elem[j] = L.elem[j-1];\n    L.elem[i-1] = x; L.length++;\n    return 1;\n}" },
   { name: "顺序表删除第 i 位（平均移 (n-1)/2）", code: "int ListDelete(SqList &L, int i, ElemType &e) {\n    if (i < 1 || i > L.length) return 0;\n    e = L.elem[i-1];\n    for (int j = i; j < L.length; j++)   /* 前移 */\n        L.elem[j-1] = L.elem[j];\n    L.length--;\n    return 1;\n}" }
  ],
  tips: ["链表题先画图再写：修改指针的顺序绝对不能错（先接新指针、再断旧指针）", "引用参数 &：要改变链表本身（头指针、长度）必须带 &", "『摘下后继』模式可统一所有删除类题：DetachAfter + free", "真题已考：归并去重(21三1)、删重复值(22三1)、统计(22三2)、链表排序(22三4)、保留第二次出现(23三1)"]
},
{ ch: "树", level: 5,
  freq: { sel: 25, solve: 7, algo: 7, algoYears: "2018~2023 每年必有，主观题最多", desc: "全卷权重第一：遍历是所有算法题的母模板" },
  structs: [
   { name: "二叉链表（考遍历、统计、交换、线索）", code: "typedef struct BiTNode {\n    ElemType data;\n    struct BiTNode *lchild, *rchild;\n} BiTNode, *BiTree;" },
   { name: "孩子兄弟表示（树↔二叉树转换）", code: "typedef struct CSNode {\n    ElemType data;\n    struct CSNode *firstchild, *nextsibling;\n} CSNode, *CSTree;" },
   { name: "哈夫曼树（静态三叉，考编码）", code: "typedef struct {\n    int weight;\n    int parent, lchild, rchild;\n} HTNode, *HuffmanTree;   /* 共 2n-1 个结点 */" }
  ],
  ops: [
   { name: "先序遍历（中序/后序只动 visit 位置）", code: "void PreOrder(BiTree T) {\n    if (T) {\n        visit(T);                    /* 访问时机：根先 */\n        PreOrder(T->lchild);         /* 再左 */\n        PreOrder(T->rchild);         /* 后右 */\n    }\n}" },
   { name: "先序非递归（栈模板，必背）", code: "void PreOrder2(BiTree T) {\n    BiTree st[100]; int top = -1;\n    BiTree p = T;\n    while (p || top != -1) {\n        if (p) {\n            visit(p); st[++top] = p; /* 访问后入栈 */\n            p = p->lchild;           /* 深入左 */\n        } else {\n            p = st[top--];           /* 回溯取栈顶 */\n            p = p->rchild;           /* 转向右 */\n        }\n    }\n}" },
   { name: "中序非递归（与先序只差 visit 位置）", code: "void InOrder2(BiTree T) {\n    BiTree st[100]; int top = -1;\n    BiTree p = T;\n    while (p || top != -1) {\n        if (p) { st[++top] = p; p = p->lchild; }\n        else {\n            p = st[top--];\n            visit(p);                /* 左走完才访问根 */\n            p = p->rchild;\n        }\n    }\n}" },
   { name: "层次遍历（队列模板，必背）", code: "void LevelOrder(BiTree T) {\n    BiTree Q[100]; int front = 0, rear = 0;\n    if (!T) return;\n    Q[rear++] = T;\n    while (front != rear) {\n        BiTree p = Q[front++];       /* 出队访问 */\n        visit(p);\n        if (p->lchild) Q[rear++] = p->lchild;\n        if (p->rchild) Q[rear++] = p->rchild;\n    }\n}" },
   { name: "统计型递归（计数/求和通用框架）", code: "int Count(BiTree T) {\n    if (!T) return 0;                /* 空树边界 */\n    int l = Count(T->lchild);        /* 左子树结果 */\n    int r = Count(T->rchild);        /* 右子树结果 */\n    return l + r + (满足条件 ? 1 : 0);  /* 合并 */\n}" }
  ],
  tips: ["递归三步曲：空树边界 → 左右子树递归 → 合并结果，一切统计题都套这个壳", "中序遍历递增 ⇔ 二叉排序树（判 BST、找 ≤X 累计都用它）", "n0=n2+1 与高度公式是每年选择/解答题的固定数字题", "真题已考：计数(18三3/21三3)、求层次(19三2)、判BST(20三4)、交换子女(22三3)、≤X平均值(23三4)"]
},
{ ch: "图", level: 5,
  freq: { sel: 19, solve: 5, algo: 3, algoYears: "2018 / 2020 / 2021 算法题 + 2023 解答综合", desc: "解答题主力：邻接矩阵还原、最短路、生成树、拓扑、关键路径轮着考" },
  structs: [
   { name: "邻接矩阵（解答题画矩阵/还原矩阵）", code: "#define MAXV 100\ntypedef struct {\n    int n, e;                    /* 顶点数、边数 */\n    int edges[MAXV][MAXV];       /* 权矩阵，0/∞ 表示不相邻 */\n} MGraph;" },
   { name: "邻接表（算法题常用，空间 O(n+e)）", code: "typedef struct ArcNode {\n    int adjvex;                  /* 邻接点编号 */\n    struct ArcNode *nextarc;     /* 下一条边 */\n    int weight;\n} ArcNode;\ntypedef struct VNode {\n    ElemType data;\n    ArcNode *firstarc;\n} VNode, AdjList[MAXV];\ntypedef struct {\n    AdjList adjlist;\n    int n, e;\n} ALGraph;" }
  ],
  ops: [
   { name: "DFS 递归框架（ visited 防圈）", code: "int visited[MAXV];\nvoid DFS(ALGraph G, int v) {\n    visited[v] = 1; visit(v);\n    ArcNode *p = G.adjlist[v].firstarc;\n    while (p) {\n        if (!visited[p->adjvex])    /* 未访问才深入 */\n            DFS(G, p->adjvex);\n        p = p->nextarc;\n    }\n}" },
   { name: "BFS 框架（队列，无权最短路）", code: "void BFS(ALGraph G, int v) {\n    int Q[MAXV], front = 0, rear = 0;\n    visited[v] = 1; Q[rear++] = v;\n    while (front != rear) {\n        int u = Q[front++];\n        ArcNode *p = G.adjlist[u].firstarc;\n        while (p) {\n            if (!visited[p->adjvex]) {\n                visited[p->adjvex] = 1;\n                Q[rear++] = p->adjvex;\n            }\n            p = p->nextarc;\n        }\n    }\n}" },
   { name: "Dijkstra 框架（按长度递增，禁负权）", code: "void Dijkstra(MGraph G, int v0) {\n    int dist[MAXV], s[MAXV] = {0};   /* s: 已确定集合 */\n    for (int i = 0; i < G.n; i++) dist[i] = G.edges[v0][i];\n    s[v0] = 1;\n    for (int i = 1; i < G.n; i++) {\n        int u = -1, min = 32767;\n        for (int j = 0; j < G.n; j++)            /* ① 选 dist 最小 */\n            if (!s[j] && dist[j] < min) { min = dist[j]; u = j; }\n        s[u] = 1;\n        for (int j = 0; j < G.n; j++)            /* ② 松弛邻接点 */\n            if (!s[j] && G.edges[u][j] < 32767 &&\n                dist[u] + G.edges[u][j] < dist[j])\n                dist[j] = dist[u] + G.edges[u][j];\n    }\n}" },
   { name: "拓扑排序框架（入度表 + 栈/队列）", code: "int TopoSort(ALGraph G) {\n    int indeg[MAXV] = {0}, st[MAXV], top = -1, cnt = 0;\n    for (int v = 0; v < G.n; v++)\n        for (ArcNode *p = G.adjlist[v].firstarc; p; p = p->nextarc)\n            indeg[p->adjvex]++;              /* 统计入度 */\n    for (int v = 0; v < G.n; v++)\n        if (!indeg[v]) st[++top] = v;        /* 入度0入栈 */\n    while (top != -1) {\n        int u = st[top--]; cnt++;            /* ① 输出 */\n        for (ArcNode *p = G.adjlist[u].firstarc; p; p = p->nextarc)\n            if (--indeg[p->adjvex] == 0)     /* ② 删边减入度 */\n                st[++top] = p->adjvex;\n    }\n    return cnt == G.n;    /* 0 ⇔ 有环（判环年年考） */\n}" }
  ],
  tips: ["邻接矩阵：行和=出度、列和=入度；无向图必对称（2020/2023 原题）", "遍历复杂度：邻接矩阵 O(n²)、邻接表 O(n+e)，两种存储都要会", "判环 ⇔ 拓扑排序输出顶点数 < n；21/22/23 连续三年考", "关键路径四量 ve→vl→e→l，l-e=0 的活动串联即关键路径"]
},
{ ch: "排序", level: 5,
  freq: { sel: 12, solve: 5, algo: 2, algoYears: "解答题每年必考一趟结果；算法题 2020/2022", desc: "『写出每趟序列』连续四年必考，八大排序代码必须能默写" },
  structs: [
   { name: "待排记录（简单数组即可）", code: "typedef int ElemType;    /* 按题意可为结构体 */\n/* R[0..n-1] 存待排元素，或 R[1..n] 哨兵式 */" }
  ],
  ops: [
   { name: "交换（快排/冒泡/选择都用）", code: "void Swap(ElemType &a, ElemType &b) {\n    ElemType t = a; a = b; b = t;\n}" },
   { name: "直接插入（基本有序时 O(n)）", code: "void InsertSort(ElemType R[], int n) {\n    for (int i = 1; i < n; i++) {\n        ElemType x = R[i];\n        int j = i - 1;\n        while (j >= 0 && R[j] > x) {\n            R[j+1] = R[j];       /* 大者后移 */\n            j--;\n        }\n        R[j+1] = x;              /* 插入 */\n    }\n}" },
   { name: "冒泡（无交换提前结束）", code: "void BubbleSort(ElemType R[], int n) {\n    for (int i = 0; i < n - 1; i++) {\n        int flag = 0;\n        for (int j = 0; j < n - 1 - i; j++)\n            if (R[j] > R[j+1]) { Swap(R[j], R[j+1]); flag = 1; }\n        if (!flag) return;       /* 已有序提前结束 */\n    }\n}" },
   { name: "快排划分（挖坑法，必背）", code: "int Partition(ElemType R[], int low, int high) {\n    ElemType pivot = R[low];     /* 枢轴取首元素 */\n    while (low < high) {\n        while (low < high && R[high] >= pivot) high--;\n        R[low] = R[high];        /* 小者挖到前坑 */\n        while (low < high && R[low] <= pivot) low++;\n        R[high] = R[low];        /* 大者挖到后坑 */\n    }\n    R[low] = pivot;              /* 枢轴落位 */\n    return low;\n}" },
   { name: "简单选择（比较次数恒 n(n-1)/2）", code: "void SelectSort(ElemType R[], int n) {\n    for (int i = 0; i < n - 1; i++) {\n        int k = i;\n        for (int j = i + 1; j < n; j++)\n            if (R[j] < R[k]) k = j;\n        if (k != i) Swap(R[i], R[k]);\n    }\n}" },
   { name: "堆下沉调整（建堆+排序核心）", code: "void Sift(ElemType R[], int low, int high) {  /* 大根堆 */\n    int i = low, j = 2 * i + 1;              /* j: i 的左孩子 */\n    ElemType x = R[i];\n    while (j <= high) {\n        if (j < high && R[j] < R[j+1]) j++;  /* 选大孩子 */\n        if (x < R[j]) { R[i] = R[j]; i = j; j = 2 * i + 1; }\n        else break;\n    }\n    R[i] = x;\n}\n/* 建堆：for (i = n/2 - 1; i >= 0; i--) Sift(R, i, n-1); */" },
   { name: "二路归并（稳定，外部排序基础）", code: "void Merge(ElemType R[], int low, int mid, int high) {\n    ElemType *t = (ElemType *)malloc((high-low+1)*sizeof(ElemType));\n    int i = low, j = mid + 1, k = 0;\n    while (i <= mid && j <= high)\n        t[k++] = R[i] <= R[j] ? R[i++] : R[j++];  /* ≤ 保证稳定 */\n    while (i <= mid) t[k++] = R[i++];\n    while (j <= high) t[k++] = R[j++];\n    for (k = 0; k < high - low + 1; k++) R[low+k] = t[k];\n    free(t);\n}" }
  ],
  tips: ["一趟结果判断口诀：快排/选择/冒泡/堆——每趟至少一个元素归位；插入/希尔/归并不归位", "稳定性口诀：插冒归基稳，选快希堆不稳", "『写出每趟序列』连续四年（19/20/21/23）考，动手模拟比背代码更重要", "快排退化：基本有序+固定枢轴 → O(n²)，答题要会写三数取中优化"]
},
{ ch: "查找", level: 5,
  freq: { sel: 13, solve: 5, algo: 2, algoYears: "2019 / 2023 算法 + 2020/2022 解答 BST", desc: "BST 构造+ASL 几乎隔年考一次，散列表构造每年一道选择题" },
  structs: [
   { name: "二叉排序树 BST（考构建/ASL/删除）", code: "typedef struct BSTNode {\n    ElemType data;\n    struct BSTNode *lchild, *rchild;\n} BSTNode, *BSTree;    /* 中序遍历得递增序列 */" },
   { name: "平衡二叉树 AVL（多一个平衡因子）", code: "typedef struct AVLNode {\n    ElemType data;\n    int bf;                      /* 平衡因子 -1/0/1 */\n    struct AVLNode *lchild, *rchild;\n} AVLNode, *AVLTree;" },
   { name: "散列表（线性探测版）", code: "#define M 13\ntypedef struct {\n    ElemType key[M];\n    int flag[M];                 /* 0空 1占用 */\n} HashTable;    /* H(key) = key % P，P取≤M最大素数 */" }
  ],
  ops: [
   { name: "折半查找（判定树数比较次数）", code: "int BinSearch(ElemType R[], int n, ElemType k) {\n    int low = 0, high = n - 1, mid;\n    while (low <= high) {\n        mid = (low + high) / 2;      /* 取整向下 */\n        if (R[mid] == k) return mid;\n        if (R[mid] > k) high = mid - 1;  /* 查左半区 */\n        else            low = mid + 1;   /* 查右半区 */\n    }\n    return -1;\n}" },
   { name: "BST 查找（路径即比较次数）", code: "BSTNode *BSTSearch(BSTree T, ElemType k) {\n    while (T && T->data != k)\n        T = (k < T->data) ? T->lchild : T->rchild;\n    return T;\n}" },
   { name: "BST 插入（构建树=反复插入）", code: "int BSTInsert(BSTree &T, ElemType k) {\n    if (!T) {\n        T = (BSTNode *)malloc(sizeof(BSTNode));\n        T->data = k; T->lchild = T->rchild = NULL;\n        return 1;\n    }\n    if (k == T->data) return 0;      /* 已存在不插 */\n    return k < T->data ? BSTInsert(T->lchild, k)\n                       : BSTInsert(T->rchild, k);\n}" },
   { name: "散列线性探测插入", code: "int HashInsert(HashTable &H, ElemType k) {\n    int d = k % P, i = 0;\n    while (i < M && H.flag[d] && H.key[d] != k) {\n        d = (d + 1) % M; i++;        /* 线性探测下一位置 */\n    }\n    if (i >= M) return 0;            /* 表满 */\n    if (H.flag[d]) return 0;         /* 已存在 */\n    H.key[d] = k; H.flag[d] = 1;\n    return 1;\n}" }
  ],
  tips: ["ASL 两算：成功（各深度平均）/ 失败（空指针位置平均），判定树画出来数层数", "BST 删除双孩子结点：用中序前驱（左子树最右下）或后继替代，再删那个结点", "散列 ASL 只与装填因子 α 有关，与 n 无关——『增大 α 提高效率』必错", "AVL 四种旋转：LL/RR 单旋、LR/RL 双旋，失衡点到插入路径首两个结点定类型"]
},
{ ch: "栈和队列", level: 4,
  freq: { sel: 17, solve: 2, algo: 3, algoYears: "2018 / 2019 / 2021 算法题", desc: "选择题每年 1~2 道（出栈序列、循环队列）；算法题偏好『只设队尾指针队列』" },
  structs: [
   { name: "顺序栈", code: "typedef struct {\n    ElemType data[100];\n    int top;             /* 栈顶指针，-1 表示空 */\n} SqStack;" },
   { name: "循环队列（数组版，牺牲一格判满）", code: "typedef struct {\n    ElemType data[100];\n    int front, rear;     /* front队头 rear队尾后一位置 */\n} SqQueue;   /* 队满: (rear+1)%M==front；个数:(rear-front+M)%M */" },
   { name: "链队列（头尾双指针）", code: "typedef struct QNode {\n    ElemType data;\n    struct QNode *next;\n} QNode;\ntypedef struct {\n    QNode *front, *rear;\n} LinkQueue;    /* 出队到空时 rear 也要指回头结点 */" }
  ],
  ops: [
   { name: "顺序栈三件套", code: "void InitStack(SqStack &s) { s.top = -1; }\nint Push(SqStack &s, ElemType x) {\n    if (s.top == 99) return 0;       /* 上溢 */\n    s.data[++s.top] = x; return 1;\n}\nint Pop(SqStack &s, ElemType &x) {\n    if (s.top == -1) return 0;       /* 下溢 */\n    x = s.data[s.top--]; return 1;\n}" },
   { name: "循环队列三件套", code: "void InitQueue(SqQueue &Q) { Q.front = Q.rear = 0; }\nint EnQueue(SqQueue &Q, ElemType x) {\n    if ((Q.rear + 1) % M == Q.front) return 0;   /* 队满 */\n    Q.data[Q.rear] = x;\n    Q.rear = (Q.rear + 1) % M;       /* 取模回绕 */\n    return 1;\n}\nint DeQueue(SqQueue &Q, ElemType &x) {\n    if (Q.front == Q.rear) return 0;             /* 队空 */\n    x = Q.data[Q.front];\n    Q.front = (Q.front + 1) % M;\n    return 1;\n}" },
   { name: "出栈序列合法性判断（模拟法）", code: "int Valid(int out[], int n) {\n    SqStack s; InitStack(s);\n    int in = 1;                      /* 下一入栈元素 */\n    for (int i = 0; i < n; i++) {\n        while (s.top == -1 || s.data[s.top] != out[i])\n            if (in <= n) Push(s, in++);          /* 不匹配就入栈 */\n            else return 0;                       /* 无元素可入 */\n        Pop(s, (ElemType&)out[i]);               /* 匹配出栈 */\n    }\n    return 1;\n}" }
  ],
  tips: ["n 个元素出栈序列数 = 卡特兰数 1/(n+1)·C(2n,n)；判断合法性用模拟法", "循环队列判满两种方案（牺牲一格 / 计数器）必须都会，元素个数公式年年考", "『只设队尾指针的循环链表队列』：rear->next 即头结点，出队 O(1)——2018 算法题", "递归=栈：递归深度即栈深，复杂度分析题一-1 用到"]
},
{ ch: "串", level: 3,
  freq: { sel: 3, solve: 1, algo: 0, algoYears: "无算法题；每年 1 选择 + 2022 解答 next/nextval", desc: "固定考 next 数组手算与 KMP 比较次数，量少但必拿" },
  structs: [
   { name: "定长顺序串", code: "#define MAXLEN 255\ntypedef struct {\n    char ch[MAXLEN];     /* ch[1..length] 存字符 */\n    int length;\n} SString;" }
  ],
  ops: [
   { name: "next 数组手算步骤（1 起下标）", code: "/* next[1]=0；next[j] = 前j-1个字符的最长相等真前后缀长度 + 1\n   例：T = a b a a b c\n       next = 0 1 1 2 2 3\n   KMP 比较次数：失配 j 滑到 next[j]，主串指针永不回溯 */" },
   { name: "朴素匹配（BF，会分析 O(n×m)）", code: "int BFIndex(SString S, SString T, int pos) {\n    int i = pos, j = 1;\n    while (i <= S.length && j <= T.length) {\n        if (S.ch[i] == T.ch[j]) { i++; j++; }\n        else { i = i - j + 2; j = 1; }   /* 主串回溯重来 */\n    }\n    return j > T.length ? i - T.length : 0;\n}" }
  ],
  tips: ["next 与 nextval 区别：nextval 把『滑过去必然再失配』的比较也消掉", "串相等 ⇔ 长度相等且对应字符全同；空串≠空格串", "存储密度 = 串值空间/总空间，块链结点越大密度越高"]
},
{ ch: "数组、广义表", level: 3,
  freq: { sel: 10, solve: 0, algo: 0, algoYears: "无算法题；每年 1~2 选择", desc: "固定考地址计算与 Head/Tail 运算，公式背熟即可" },
  structs: [
   { name: "稀疏矩阵三元组表", code: "#define MAXSIZE 100\ntypedef struct {\n    int i, j;            /* 行、列下标 */\n    ElemType e;\n} Triple;\ntypedef struct {\n    Triple data[MAXSIZE];\n    int mu, nu, tu;      /* 行数、列数、非零元个数 */\n} TSMatrix;" }
  ],
  ops: [
   { name: "地址计算公式集（必背）", code: "/* 行优先（0起）：LOC(i,j) = LOC(0,0) + (i×n + j)×L\n   列优先（0起）：LOC(i,j) = LOC(0,0) + (j×m + i)×L\n   对称矩阵下三角（1起，i≥j）：k = i(i-1)/2 + j\n   上三角（1起，i<j）：        k = j(j-1)/2 + i\n   广义表：长度=最外层元素数，深度=括号最大嵌套层数 */" },
   { name: "Head/Tail 运算规则（每年考）", code: "/* Head：取最外层第一个元素（可能是原子）\n   Tail：取除表头外其余元素构成的表（一定是表）\n   L = (a,(b,c),(d,(e)))：Head(L)=a，Tail(L)=((b,c),(d,(e)))\n   复合化简从最外层往里，一层一做 */" }
  ],
  tips: ["先确认下标从 0 还是 1 起，再套公式——23 年一-7 就是 0 起上三角", "稀疏矩阵转置：快速转置按列计数 cpot，O(列数+非零元)", "广义表 Head 可能是原子，Tail 永远是表——填空题高频陷阱"]
},
{ ch: "绪论", level: 2,
  freq: { sel: 7, solve: 1, algo: 0, algoYears: "无算法题；每年 1~2 选择", desc: "考概念（三要素、五特性）与复杂度分析，2023 新增递归复杂度选择" },
  structs: [],
  ops: [
   { name: "复杂度速查（会认循环形状）", code: "/* 单层 n 循环              → O(n)\n   两层独立 n 循环          → O(n²)\n   外层 n、内层 j*=2        → O(n log n)\n   i *= 2 / i /= 2         → O(log n)\n   递归 T(n)=T(n-1)+1      → O(n)\n   递归 T(n)=2T(n/2)+n     → O(n log n)\n   大O规则：去系数、留最高阶，看最坏情况 */" }
  ],
  tips: ["算法五特性：有穷、确定、可行、有输入、有输出", "三要素：逻辑结构、存储结构、运算（定义看逻辑、实现看存储）", "空间复杂度：递归看最大栈深，循环看辅助变量个数"]
}
];
