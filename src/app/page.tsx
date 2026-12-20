import { getSortedPostsData } from '@/lib/api';
import { getFeaturedArt } from '@/lib/atlas';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import HeroBackground from '@/components/HeroBackground';
import HeroIntro from '@/components/HeroIntro';
import Reveal from '@/components/Reveal';
import ToolCard, { type Tool } from '@/components/ToolCard';
import PostCard from '@/components/PostCard';
import { Plus } from '@/components/icons';
import styles from './page.module.css';

const REPO = 'https://github.com/zhuhairong/blog';

const TOOLS: Tool[] = [
    {
        href: '/poetry-atlas',
        title: '中国诗歌时空图谱',
        desc: '从地域与时间两个维度梳理中国诗人与作品。每篇作品的创作地、系年与情境均标注考据依据、地理精度与置信度，学术争议完整保留、诸说并列。',
        icon: '🗺️',
        tags: ['时空地图', '考据溯源', '异说并存'],
        from: '#7c5cff',
        to: '#f472b6',
        glow: '124, 92, 255',
    },
    {
        href: '/c-utils',
        title: 'C-Utils 代码库',
        desc: '149 个轻量级 C 语言工具库，涵盖数据结构、算法、系统编程、网络协议、加密编码等领域。模块化设计，即插即用。',
        icon: '📦',
        tags: ['149 模块', '源码浏览', '分类索引'],
        from: '#8b5cf6',
        to: '#6366f1',
        glow: '139, 92, 246',
    },
    {
        href: '/eng.html',
        title: '英语单词大冒险',
        desc: '人教版八年级下册英语单词学习游戏，包含 8 个单元完整词库。支持单词卡片、选择题、拼写练习等多种学习模式。',
        icon: '📚',
        tags: ['单词卡片', '拼写练习', '成就系统'],
        from: '#6366f1',
        to: '#a855f7',
        glow: '99, 102, 241',
    },
    {
        href: '/cem.html',
        title: '化学元素闯关',
        desc: '初中化学知识点闯关游戏，涵盖 1-36 号元素、离子符号、化合价、化学式等 8 大关卡。随机出题，举一反三。',
        icon: '🧪',
        tags: ['8 大关卡', '随机出题', '知识点仓库'],
        from: '#10b981',
        to: '#059669',
        glow: '16, 185, 129',
    },
    {
        href: '/tang-poems.html',
        title: '唐诗三百首 · 墨韵',
        desc: '精选 111 首经典唐诗，涵盖李白、杜甫、王维、白居易等 35 位名家名作。支持搜索分类，水墨风格沉浸式阅读。',
        icon: '📜',
        tags: ['111 首经典', '分类浏览', '水墨风格'],
        from: '#f59e0b',
        to: '#d97706',
        glow: '245, 158, 11',
    },
    {
        href: '/quadratic.html',
        title: '一元二次方程详解',
        desc: '系统讲解一元二次方程的五种解法：直接开平方法、配方法、公式法、因式分解法、十字交叉法，含可视化图解。',
        icon: '📐',
        tags: ['五种解法', '可视化图解', '交互练习'],
        from: '#0ea5e9',
        to: '#3b82f6',
        glow: '14, 165, 233',
    },
    {
        href: '/english-grammar/index.html',
        title: '初中英语语法闯关',
        desc: '初中英语语法学习工具，涵盖 7 大模块：现在完成时、过去进行时、被动语态、情态动词、不定式与动名词等。',
        icon: '📖',
        tags: ['7 大模块', '闯关学习', '成就系统'],
        from: '#14b8a6',
        to: '#0d9488',
        glow: '20, 184, 166',
    },
    {
        href: '/cloze/index.html',
        title: '英语完型填空训练',
        desc: '中考英语核心词汇完型填空专项训练。涵盖词汇记忆、语境理解、语法搭配等多维度练习，按日计划循序渐进。',
        icon: '✍️',
        tags: ['完型填空', '中考词汇', '每日计划'],
        from: '#f97316',
        to: '#ea580c',
        glow: '249, 115, 22',
    },
    {
        href: '/vocabulary/index.html',
        title: '初中英语单词记忆',
        desc: '初中英语全年级单词学习工具，涵盖七年级到九年级上下册核心词汇。支持英汉互译、拼写练习、易混淆词辨析。',
        icon: '🔤',
        tags: ['全年级词库', '英汉互译', '易混淆词'],
        from: '#38bdf8',
        to: '#0284c7',
        glow: '56, 189, 248',
    },
    {
        href: '/kanshu-xiaao.html?v=5',
        title: '啃书 · 笑傲江湖（简易版）',
        desc: '《笑傲江湖》简易版英文分级读本，逐段对照译文，附带生词本与朗读，适合边读边查、反复巩固。',
        icon: '📖',
        tags: ['分级阅读', '逐段中译', '生词本'],
        from: '#f43f5e',
        to: '#be123c',
        glow: '244, 63, 94',
    },
    {
        href: '/physics-core.html',
        title: '物理核心考点手册',
        desc: '义务教育物理核心考点手册（2022年版课标），按主题分级整理考点，支持搜索、难度筛选、学习进度标记与深色模式。',
        icon: '⚛️',
        tags: ['考点手册', '难度分级', '进度标记'],
        from: '#6366f1',
        to: '#4338ca',
        glow: '99, 102, 241',
    },
    {
        href: '/bio-core.html',
        title: '生物核心考点手册',
        desc: '义务教育生物核心考点手册（2022年版课标），覆盖七大主题 79 个考点，含微专题与初高衔接扩展，支持搜索、筛选、进度标记与深色模式。',
        icon: '🧬',
        tags: ['考点手册', '七大主题', '进度标记'],
        from: '#059669',
        to: '#047857',
        glow: '5, 150, 105',
    },
    {
        href: '/chem-core.html',
        title: '化学核心考点手册',
        desc: '义务教育化学核心考点手册（2022年版课标），覆盖五个单元 55 个考点，含微专题、化学方程式与初高衔接扩展，支持搜索、筛选、进度标记与深色模式。',
        icon: '⚗️',
        tags: ['考点手册', '五个单元', '进度标记'],
        from: '#d97706',
        to: '#b45309',
        glow: '217, 119, 6',
    },
    {
        href: '/sanjiao-hanshu/index.html?v=2',
        title: '三角函数 · 互动动画课',
        desc: '从测量旗杆高度出发的三角函数入门课：10 节带动画与中文语音旁白的章节，讲解直角三角形定义、特殊角函数值、单位圆与正弦曲线，附互动练习与随堂检测。',
        icon: '📐',
        tags: ['动画旁白', '单位圆', '随堂检测'],
        from: '#22d3ee',
        to: '#0891b2',
        glow: '34, 211, 238',
    },
    {
        href: '/earth-globe/index.html',
        title: '3D 地球 · 国界线与著名地标',
        desc: '可拖拽旋转的 3D 地球：高清卫星贴图、国界线、省界与 65 个著名地标。点击地标查看详情并自动飞抵；点击任意国家看首都与人口；点击中国各省看省会、人口、面积与 GDP；371 个国家 5A 景区绿点常显、点击看省份与批次；支持分类筛选、随机漫游、搜索与经纬网。',
        icon: '🌍',
        tags: ['3D 地球', '国界线', '著名地标'],
        from: '#3b82f6',
        to: '#1e3a8a',
        glow: '59, 130, 246',
    },
    {
        href: '/china3d.html',
        title: '中国三维地形图 · SRTM 真实高程',
        desc: '基于 SRTM 真实高程数据的 3D 中国地形沙盘：1200×900 网格、230 座山峰与 40 条山脉标注、29 条江河、省界国界、省市县三级行政地名（随缩放分级浮现）与三级阶梯示意；分层设色+山体阴影+等高线，垂直夸张 1–100× 可调（含真实比例）；9 个预设视角、单击飞至、双击放大、悬停查海拔。单文件零依赖，双击即用。',
        icon: '⛰️',
        tags: ['3D 地形', '真实高程', '230 峰标注'],
        from: '#0ea5e9',
        to: '#15803d',
        glow: '14, 165, 233',
    },
    {
        href: '/bicycle3d.html',
        title: '3D 公路自行车 · 写实 PBR',
        desc: 'Three.js r187 实时渲染的写实公路车：清漆车漆+金属闪粉、镀铬/拉丝钢/橡胶全 PBR 材质、摄影棚柔光箱 IBL、软阴影、镜面地台反射、GTAO 环境遮蔽与 HDR Bloom；真实几何——28c 胎接地压扁、142mm 开档后叉、链条按节圆啮合、胎侧印字、脚撑停车姿态；五色车漆可换、自动旋转、双击复位。',
        icon: '🚲',
        tags: ['PBR 清漆', '摄影棚光', '实时反射'],
        from: '#dc2626',
        to: '#7f1d1d',
        glow: '220, 38, 38',
    },
    {
        href: '/museum/index.html',
        title: '国家博物馆 · 数字展陈',
        desc: '国宝沉浸式数字展陈：后母戊鼎、曾侯乙编钟、越王勾践剑等重器手绘场景图与文物特写，年代 chronicle、出土地图、解说词摘录与名句选；双页展陈（主页 + showcase 场景廊），WebP 优化后仅 20MB。',
        icon: '🏛️',
        tags: ['国宝重器', '手绘场景', '年代地图'],
        from: '#8a6a3f',
        to: '#4e3a1e',
        glow: '138, 106, 63',
    },
    {
        href: '/rocket-launch.html',
        title: '3D 火箭发射 · 从倒计时到卫星部署',
        desc: '基于 Three.js 的真实还原模拟：类 Falcon 9 火箭全任务剖面——倒计时、起飞、MaxQ、MECO、抛罩、级间分离、星箭分离与太阳翼展开直至入轨总结；RK4 定步长物理积分、真实量级参数（起飞质量 549 t、TWR 1.41、入轨近地点 256 km），三种相机、HUD 遥测、事件日志与逐位可复现的确定性仿真。',
        icon: '🚀',
        tags: ['3D 模拟', '真实物理', '卫星部署'],
        from: '#f97316',
        to: '#dc2626',
        glow: '249, 115, 22',
    },
    {
        href: '/newsdesk.html',
        title: 'NewsDesk · 实时新闻台',
        desc: '单文件聚合新闻客户端，双击 HTML 即用、零依赖：20+ 国内外新闻源（RSS/JSON 双协议）、CORS 代理降级链、事件聚类折叠同事件多源报道、未读标记与新内容置顶、按源配额保留、三套主题，全部数据留在本地浏览器。',
        icon: '📰',
        tags: ['新闻聚合', '事件聚类', '单文件版'],
        from: '#e0a458',
        to: '#d96f4e',
        glow: '224, 164, 88',
    },
];

const FEATURED = TOOLS[0];
const REST = TOOLS.slice(1);

export default function Home() {
    const posts = getSortedPostsData();
    // 特色卡的古画背景：与图谱主页主视觉同一幅，形成「进门—进屋」的一致感。
    // 数据可能尚未构建（派生层缺失），此时返回 null，卡片退化为纯渐变，不会裂图。
    const heroArt = getFeaturedArt('atlas-hero');

    return (
        <>
            <Header />

            <section className={styles.hero}>
                <HeroBackground />
                <div className={styles.heroGrid} aria-hidden="true" />
                <span className={`${styles.orb} ${styles.orb1}`} aria-hidden="true" />
                <span className={`${styles.orb} ${styles.orb2}`} aria-hidden="true" />
                <span className={`${styles.orb} ${styles.orb3}`} aria-hidden="true" />

                <div className="container">
                    <div className={styles.heroContent}>
                        <HeroIntro repo={REPO} />
                    </div>
                </div>
            </section>

            <div className="container">
                <section id="tools" className={styles.section}>
                    <Reveal>
                        <div className={styles.sectionHead}>
                            <div>
                                <p className={styles.sectionEyebrow}>Featured</p>
                                <h2 className={styles.sectionTitle}>精选作品</h2>
                            </div>
                        </div>
                    </Reveal>

                    <Reveal delay={60}>
                        <div className={styles.featured}>
                            <ToolCard
                                tool={FEATURED}
                                featured
                                art={
                                    heroArt
                                        ? {
                                              src: heroArt.src,
                                              title: heroArt.artTitle,
                                              artist: heroArt.artArtist,
                                          }
                                        : null
                                }
                            />
                        </div>
                    </Reveal>

                    <div className={styles.toolGrid}>
                        {REST.map((tool, i) => (
                            <Reveal key={tool.href} delay={50 * (i % 3)}>
                                <ToolCard tool={tool} />
                            </Reveal>
                        ))}
                    </div>
                </section>

                <section id="writing" className={styles.section}>
                    <Reveal>
                        <div className={styles.sectionHead}>
                            <div>
                                <p className={styles.sectionEyebrow}>Writings</p>
                                <h2 className={styles.sectionTitle}>最新文章</h2>
                            </div>
                            <a
                                href={`${REPO}/new/master/posts`}
                                target="_blank"
                                rel="noreferrer"
                                className={styles.newPost}
                            >
                                <Plus size={15} />
                                写新文章
                            </a>
                        </div>
                    </Reveal>

                    {posts.length === 0 ? (
                        <Reveal delay={60}>
                            <div className={styles.empty}>
                                <span className={styles.emptyIcon} aria-hidden="true">
                                    📝
                                </span>
                                <p className={styles.emptyText}>还没有文章，去 GitHub 写下第一篇吧。</p>
                            </div>
                        </Reveal>
                    ) : (
                        <div className={styles.postGrid}>
                            {posts.map((post, i) => (
                                <Reveal key={post.id} delay={50 * (i % 3)}>
                                    <PostCard post={post} />
                                </Reveal>
                            ))}
                        </div>
                    )}
                </section>

                <section className={styles.section}>
                    <Reveal>
                        <div className={styles.cta}>
                            <div className={styles.ctaContent}>
                                <h2 className={styles.ctaTitle}>代码、学习、写作，都在这里</h2>
                                <p className={styles.ctaDesc}>
                                    所有项目都开源在 GitHub，欢迎 star、提 issue，或者直接 fork 走改造。
                                </p>
                                <div className={styles.ctaActions}>
                                    <a
                                        href={REPO}
                                        target="_blank"
                                        rel="noreferrer"
                                        className={`${styles.btn} ${styles.btnPrimary}`}
                                    >
                                        <svg
                                            viewBox="0 0 16 16"
                                            width="18"
                                            height="18"
                                            fill="currentColor"
                                            aria-hidden="true"
                                        >
                                            <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
                                        </svg>
                                        访问 GitHub 仓库
                                    </a>
                                    <a href="/c-utils" className={`${styles.btn} ${styles.btnGhost}`}>
                                        浏览 C-Utils 源码
                                    </a>
                                </div>
                            </div>
                        </div>
                    </Reveal>
                </section>
            </div>

            <Footer />
        </>
    );
}
