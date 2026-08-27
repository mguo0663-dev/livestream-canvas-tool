"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  HelpCircle,
  Moon,
  Settings,
  ChevronDown,
  Download,
  Check,
  Video,
  Type,
  Sparkles,
  Image as ImageIcon,
  Crosshair,
  Upload,
  X,
  Loader2,
  Wand2,
  History,
  Key,
} from "lucide-react";

// 自定义星星图标（来自 /图标等/星星.svg，fill 使用 currentColor 继承文字颜色）
// viewBox 基于 path 实际坐标范围计算：x[8.4,55] y[13.2,55]，居中显示
const StarIcon = ({ className = "", style }: { className?: string; style?: React.CSSProperties }) => (
  <svg className={className} style={style} viewBox="5 10 55 50" fill="currentColor" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">
    <path d="M25.5465,29.9565 C25.12125,30.071475 25.12125,30.7944 25.5465,30.909375 C29.416275,31.964625 32.54265,33.89085 34.925625,36.689625 C37.225125,39.3876 38.834775,42.898275 39.753,47.2185 C39.8475,47.667375 40.66335,47.667375 40.761,47.2185 C41.679225,42.898275 43.2873,39.3876 45.585225,36.689625 C47.97135,33.89085 51.097725,31.964625 54.9675,30.909375 C55.3896,30.79125 55.3896,30.071475 54.9675,29.9565 C51.097725,28.90125 47.97135,26.975025 45.585225,24.17625 C43.285725,21.478275 41.67765,17.9676 40.761,13.647375 C40.66335,13.1985 39.8475,13.1985 39.753,13.647375 C38.834775,17.9676 37.225125,21.478275 34.925625,24.17625 C32.54265,26.975025 29.416275,28.90125 25.5465,29.9565 Z M11.592,41.776875 C11.3841,41.832 11.3841,42.186375 11.592,42.246225 C13.63635,42.791175 15.28695,43.802325 16.542225,45.276525 C17.751825,46.694025 18.596025,48.546225 19.07325,50.829975 C19.1205,51.056775 19.52685,51.056775 19.5741,50.829975 C20.051325,48.546225 20.895525,46.694025 22.105125,45.276525 C23.3604,43.802325 25.009425,42.791175 27.05535,42.246225 C27.267975,42.186375 27.267975,41.832 27.05535,41.773725 C25.009425,41.2272 23.3604,40.217625 22.105125,38.745 C20.895525,37.322775 20.051325,35.469 19.5741,33.189975 C19.52685,32.960025 19.1205,32.960025 19.07325,33.189975 C18.596025,35.473725 17.75025,37.32435 16.542225,38.745 C15.28695,40.217625 13.63635,41.228775 11.592,41.776875 Z M8.4105,22.302 C8.2026,22.365 8.2026,22.747725 8.4105,22.813875 C9.851625,23.24385 11.025,23.9904 11.927475,25.050375 C12.793725,26.0631 13.4127,27.362475 13.785975,28.9485 C13.836375,29.169 14.2695,29.169 14.324625,28.9485 C14.699475,27.362475 15.316875,26.0631 16.179975,25.050375 C17.0856,23.9904 18.258975,23.24385 19.7001,22.810725 C19.908,22.747725 19.908,22.365 19.7001,22.302 C18.258975,21.868875 17.0856,21.12075 16.179975,20.06235 C15.31845,19.04805 14.699475,17.748675 14.324625,16.16265 C14.2695,15.94215 13.836375,15.94215 13.785975,16.16265 C13.40955,17.748675 12.790575,19.04805 11.927475,20.06235 C11.023425,21.122325 9.851625,21.87045 8.4105,22.306725 L8.4105,22.302 L8.4105,22.302 Z" />
  </svg>
);

const CANVAS_W = 828;
const CANVAS_H = 280;
const PREVIEW_W = 830;
const PREVIEW_H = 1792;

const MASK = "/mask/遮罩图.png";

// 模版：thumb 和 base 使用同一张图，确保预览和画布一致；cat 对应 CATS 分类
const TEMPLATES = [
  // 鹿茸滋补 (5)
  { id: "t1", name: "鹿茸-1", img: "/templates/鹿茸滋补-download.png", cat: "鹿茸滋补", color: "暖色调" },
  { id: "t2", name: "鹿茸-2", img: "/templates/鹿茸滋补-download-1.png", cat: "鹿茸滋补", color: "暖色调" },
  { id: "t3", name: "鹿茸-3", img: "/templates/鹿茸滋补-download-2.png", cat: "鹿茸滋补", color: "暖色调" },
  { id: "t4", name: "鹿茸-4", img: "/templates/鹿茸滋补-download-3.png", cat: "鹿茸滋补", color: "暖色调" },
  { id: "t5", name: "鹿茸-5", img: "/templates/鹿茸滋补-download-4.png", cat: "鹿茸滋补", color: "暖色调" },
  // 白酒 (7)
  { id: "t6", name: "白酒-1", img: "/templates/白酒-download.png", cat: "白酒", color: "金色" },
  { id: "t7", name: "白酒-2", img: "/templates/白酒-download-1.png", cat: "白酒", color: "金色" },
  { id: "t8", name: "白酒-3", img: "/templates/白酒-download-10.png", cat: "白酒", color: "金色" },
  { id: "t9", name: "白酒-4", img: "/templates/白酒-download-11.png", cat: "白酒", color: "金色" },
  { id: "t10", name: "白酒-5", img: "/templates/白酒-download-13.png", cat: "白酒", color: "金色" },
  { id: "t11", name: "白酒贴片", img: "/templates/白酒-模版-白酒贴片.png", cat: "白酒", color: "金色" },
  { id: "t12", name: "白酒1贴片", img: "/templates/白酒-模版-白酒1贴片.png", cat: "白酒", color: "金色" },
  // 中药养生 (10)
  { id: "t13", name: "中药-1", img: "/templates/中药养生-download.png", cat: "中药养生", color: "棕色" },
  { id: "t14", name: "中药-2", img: "/templates/中药养生-download-1.png", cat: "中药养生", color: "棕色" },
  { id: "t15", name: "中药-3", img: "/templates/中药养生-download-2.png", cat: "中药养生", color: "棕色" },
  { id: "t16", name: "中药-4", img: "/templates/中药养生-download-3.png", cat: "中药养生", color: "棕色" },
  { id: "t17", name: "中药-5", img: "/templates/中药养生-download-4.png", cat: "中药养生", color: "棕色" },
  { id: "t18", name: "中药-6", img: "/templates/中药养生-download-5.png", cat: "中药养生", color: "棕色" },
  { id: "t19", name: "中药-7", img: "/templates/中药养生-download-6.png", cat: "中药养生", color: "棕色" },
  { id: "t20", name: "中药-8", img: "/templates/中药养生-download-7.png", cat: "中药养生", color: "棕色" },
  { id: "t21", name: "中药-9", img: "/templates/中药养生-download-8.png", cat: "中药养生", color: "棕色" },
  { id: "t22", name: "中药滋养贴片", img: "/templates/中药养生-模版-中药滋养贴片.png", cat: "中药养生", color: "棕色" },
  // 收藏 (21)
  { id: "t23", name: "收藏-1", img: "/templates/收藏-download.png", cat: "收藏", color: "绿色" },
  { id: "t24", name: "收藏-2", img: "/templates/收藏-download-1.png", cat: "收藏", color: "暖色调" },
  { id: "t25", name: "收藏-3", img: "/templates/收藏-download-2.png", cat: "收藏", color: "棕色" },
  { id: "t26", name: "收藏-4", img: "/templates/收藏-download-3.png", cat: "收藏", color: "绿色" },
  { id: "t27", name: "收藏-5", img: "/templates/收藏-download-4.png", cat: "收藏", color: "金色" },
  { id: "t28", name: "收藏-6", img: "/templates/收藏-download-5.png", cat: "收藏", color: "暖色调" },
  { id: "t29", name: "收藏-7", img: "/templates/收藏-download-6.png", cat: "收藏", color: "绿色" },
  { id: "t30", name: "收藏-8", img: "/templates/收藏-download-7.png", cat: "收藏", color: "金色" },
  { id: "t31", name: "收藏-9", img: "/templates/收藏-download-8.png", cat: "收藏", color: "暖色调" },
  { id: "t32", name: "收藏-10", img: "/templates/收藏-download-9.png", cat: "收藏", color: "棕色" },
  { id: "t33", name: "收藏-11", img: "/templates/收藏-download-10.png", cat: "收藏", color: "绿色" },
  { id: "t34", name: "收藏-12", img: "/templates/收藏-download-14.png", cat: "收藏", color: "绿色" },
  { id: "t35", name: "收藏-13", img: "/templates/收藏-download-15.png", cat: "收藏", color: "金色" },
  { id: "t36", name: "收藏-14", img: "/templates/收藏-download-18.png", cat: "收藏", color: "暖色调" },
  { id: "t37", name: "收藏-15", img: "/templates/收藏-download-19.png", cat: "收藏", color: "绿色" },
  { id: "t38", name: "收藏-16", img: "/templates/收藏-download-25.png", cat: "收藏", color: "棕色" },
  { id: "t39", name: "收藏-模版A", img: "/templates/收藏-20260812_ccf5e0e4f9.png", cat: "收藏", color: "金色" },
  { id: "t40", name: "国宝", img: "/templates/收藏-国宝.png", cat: "收藏", color: "金色" },
  { id: "t41", name: "国宝2", img: "/templates/收藏-国宝2.png", cat: "收藏", color: "金色" },
  { id: "t42", name: "珠宝", img: "/templates/收藏-珠宝.png", cat: "收藏", color: "金色" },
  { id: "t43", name: "首饰珠宝", img: "/templates/收藏-首饰珠宝.png", cat: "收藏", color: "金色" },
  // 食补 (3)
  { id: "t44", name: "食补-1", img: "/templates/食补-download.png", cat: "食补", color: "绿色" },
  { id: "t45", name: "食补-2", img: "/templates/食补-download-3.png", cat: "食补", color: "绿色" },
  { id: "t46", name: "生鲜", img: "/templates/食补-生鲜.png", cat: "食补", color: "绿色" },
  // 滋补 (4)
  { id: "t47", name: "滋补-1", img: "/templates/滋补-download.png", cat: "滋补", color: "暖色调" },
  { id: "t48", name: "滋补-2", img: "/templates/滋补-download-21.png", cat: "滋补", color: "暖色调" },
  { id: "t49", name: "滋补-3", img: "/templates/滋补-download-22.png", cat: "滋补", color: "暖色调" },
  { id: "t50", name: "滋补-4", img: "/templates/滋补-download-23.png", cat: "滋补", color: "暖色调" },
  // 居家 (17)
  { id: "t51", name: "居家-1", img: "/templates/居家-download.png", cat: "居家", color: "绿色" },
  { id: "t52", name: "居家-2", img: "/templates/居家-download-1.png", cat: "居家", color: "绿色" },
  { id: "t53", name: "居家-3", img: "/templates/居家-download-2.png", cat: "居家", color: "绿色" },
  { id: "t54", name: "居家-4", img: "/templates/居家-download-3.png", cat: "居家", color: "绿色" },
  { id: "t55", name: "居家-5", img: "/templates/居家-download-4.png", cat: "居家", color: "绿色" },
  { id: "t56", name: "居家-6", img: "/templates/居家-download-5.png", cat: "居家", color: "绿色" },
  { id: "t57", name: "居家-7", img: "/templates/居家-download-6.png", cat: "居家", color: "绿色" },
  { id: "t58", name: "居家-8", img: "/templates/居家-download-7.png", cat: "居家", color: "绿色" },
  { id: "t59", name: "居家-9", img: "/templates/居家-download-8.png", cat: "居家", color: "绿色" },
  { id: "t60", name: "居家-10", img: "/templates/居家-download-9.png", cat: "居家", color: "绿色" },
  { id: "t61", name: "居家-11", img: "/templates/居家-download-10.png", cat: "居家", color: "绿色" },
  { id: "t62", name: "居家-12", img: "/templates/居家-download-11.png", cat: "居家", color: "绿色" },
  { id: "t63", name: "居家-13", img: "/templates/居家-download-16.png", cat: "居家", color: "绿色" },
  { id: "t64", name: "居家-14", img: "/templates/居家-download-17.png", cat: "居家", color: "绿色" },
  { id: "t65", name: "居家-15", img: "/templates/居家-download-24.png", cat: "居家", color: "绿色" },
  { id: "t66", name: "家居", img: "/templates/居家-家居.png", cat: "居家", color: "绿色" },
  { id: "t67", name: "居家贴片", img: "/templates/居家-模版-居家贴片.png", cat: "居家", color: "绿色" },
  // 服饰 (7)
  { id: "t68", name: "服饰-1", img: "/templates/服饰-download.png", cat: "服饰", color: "红色" },
  { id: "t69", name: "服饰-2", img: "/templates/服饰-download-1.png", cat: "服饰", color: "红色" },
  { id: "t70", name: "服饰-3", img: "/templates/服饰-download-2.png", cat: "服饰", color: "红色" },
  { id: "t71", name: "服饰-4", img: "/templates/服饰-download-3.png", cat: "服饰", color: "红色" },
  { id: "t72", name: "服饰-5", img: "/templates/服饰-download-4.png", cat: "服饰", color: "红色" },
  { id: "t73", name: "服饰-6", img: "/templates/服饰-download-5.png", cat: "服饰", color: "红色" },
  { id: "t74", name: "服饰-7", img: "/templates/服饰-download-6.png", cat: "服饰", color: "红色" },
  // 中式刺绣 (9)
  { id: "t75", name: "刺绣-1", img: "/templates/中式刺绣-download.png", cat: "中式刺绣", color: "红色" },
  { id: "t76", name: "刺绣-2", img: "/templates/中式刺绣-download-1.png", cat: "中式刺绣", color: "红色" },
  { id: "t77", name: "刺绣-3", img: "/templates/中式刺绣-download-2.png", cat: "中式刺绣", color: "红色" },
  { id: "t78", name: "刺绣-4", img: "/templates/中式刺绣-download-3.png", cat: "中式刺绣", color: "红色" },
  { id: "t79", name: "刺绣-5", img: "/templates/中式刺绣-download-4.png", cat: "中式刺绣", color: "红色" },
  { id: "t80", name: "刺绣-6", img: "/templates/中式刺绣-download-5.png", cat: "中式刺绣", color: "红色" },
  { id: "t81", name: "刺绣-7", img: "/templates/中式刺绣-download-12.png", cat: "中式刺绣", color: "红色" },
  { id: "t82", name: "刺绣-8", img: "/templates/中式刺绣-download-20.png", cat: "中式刺绣", color: "红色" },
  { id: "t83", name: "丝绸", img: "/templates/中式刺绣-丝绸1.png", cat: "中式刺绣", color: "金色" },
  // 桑蚕丝 (7)
  { id: "t84", name: "桑蚕丝-1", img: "/templates/桑蚕丝-download-4.png", cat: "桑蚕丝", color: "金色" },
  { id: "t85", name: "桑蚕丝-2", img: "/templates/桑蚕丝-download-5.png", cat: "桑蚕丝", color: "金色" },
  { id: "t86", name: "桑蚕丝-3", img: "/templates/桑蚕丝-download-6.png", cat: "桑蚕丝", color: "金色" },
  { id: "t87", name: "桑蚕丝-4", img: "/templates/桑蚕丝-download-7.png", cat: "桑蚕丝", color: "金色" },
  { id: "t88", name: "桑蚕丝-5", img: "/templates/桑蚕丝-download-8.png", cat: "桑蚕丝", color: "金色" },
  { id: "t89", name: "桑蚕丝-6", img: "/templates/桑蚕丝-download-9.png", cat: "桑蚕丝", color: "金色" },
  { id: "t90", name: "白酒S", img: "/templates/桑蚕丝-白酒.png", cat: "桑蚕丝", color: "金色" },
  // 茶叶 (8)
  { id: "t91", name: "茶园", img: "/templates/茶叶-茶园.png", cat: "茶叶", color: "绿色" },
  { id: "t92", name: "茶叶2", img: "/templates/茶叶-茶叶2.png", cat: "茶叶", color: "绿色" },
  { id: "t93", name: "茶园贴片", img: "/templates/茶叶-模版-茶园贴片.png", cat: "茶叶", color: "绿色" },
  { id: "t94", name: "茶叶-模版B", img: "/templates/茶叶-93949732-6817-4dd8-921b-0af4dabfef40.png", cat: "茶叶", color: "绿色" },
  { id: "t95", name: "茶叶-5", img: "/templates/茶叶-download.png", cat: "茶叶", color: "绿色" },
  { id: "t96", name: "茶叶-6", img: "/templates/茶叶-download-1.png", cat: "茶叶", color: "绿色" },
  { id: "t97", name: "茶叶-7", img: "/templates/茶叶-download-2.png", cat: "茶叶", color: "绿色" },
  { id: "t98", name: "茶叶-8", img: "/templates/茶叶-download-12.png", cat: "茶叶", color: "绿色" },
];

const LOGOS = [
  { id: "l1", name: "618官方选品", src: "/logos/26-618.png", thumb: "/logos/26-618列表.png" },
  { id: "l2", name: "官方选品", src: "/logos/官方宣品.png", thumb: "/logos/官方选品-列表.png" },
];

// AI 风格库
const STYLE_LIBRARY = [
  { id: "s1", name: "山水新中式", img: "/styles/huaban-6102193616.png", cat: "收藏", color: "绿色", style: "传统" },
  { id: "s2", name: "夕阳山景", img: "/styles/huaban-6579744089.png", cat: "收藏", color: "暖色调", style: "自然" },
  { id: "s3", name: "古典云纹", img: "/styles/huaban-6646739630.jpg", cat: "收藏", color: "棕色", style: "奢华" },
  { id: "s4", name: "清新海边", img: "/styles/huaban-7234193342.jpg", cat: "居家", color: "绿色", style: "温馨" },
  { id: "s5", name: "江南意境", img: "/styles/huaban-4397334967.jpg", cat: "收藏", color: "绿色", style: "高端" },
  { id: "s6", name: "暖阳秋韵", img: "/styles/huaban-4290895868.jpg", cat: "收藏", color: "暖色调", style: "自然" },
  { id: "s7", name: "碧波翠意", img: "/styles/huaban-5028855315.jpg", cat: "居家", color: "绿色", style: "温馨" },
  { id: "s8", name: "霞光山色", img: "/styles/huaban-5597397987.jpg", cat: "收藏", color: "暖色调", style: "自然" },
  { id: "s9", name: "水墨远山", img: "/styles/huaban-5837105103.jpg", cat: "收藏", color: "棕色", style: "传统" },
  { id: "s10", name: "古韵金辉", img: "/styles/huaban-6109765023.png", cat: "收藏", color: "金色", style: "奢华" },
  { id: "s11", name: "幽兰清雅", img: "/styles/huaban-6437949082.jpg", cat: "居家", color: "绿色", style: "高端" },
  { id: "s12", name: "云雾缭绕", img: "/styles/huaban-6635126165.jpg", cat: "收藏", color: "棕色", style: "自然" },
  { id: "s13", name: "青绿山水", img: "/styles/huaban-6856363229.png", cat: "收藏", color: "绿色", style: "传统" },
  { id: "s14", name: "暖意田园", img: "/styles/huaban-6875857520.jpg", cat: "居家", color: "暖色调", style: "温馨" },
  { id: "s15", name: "金秋华彩", img: "/styles/huaban-6984514408.png", cat: "收藏", color: "金色", style: "奢华" },
  { id: "s16", name: "翠竹清韵", img: "/styles/huaban-7180738270.jpg", cat: "居家", color: "绿色", style: "自然" },
  { id: "s17", name: "暮色苍茫", img: "/styles/huaban-7234193342.jpg", cat: "收藏", color: "暖色调", style: "高端" },
  { id: "s18", name: "雪域苍穹", img: "/styles/huaban-5522037731.jpg", cat: "收藏", color: "暖色调", style: "高端" },
  { id: "s19", name: "禅意幽兰", img: "/styles/huaban-5723727150.png", cat: "收藏", color: "绿色", style: "传统" },
  { id: "s20", name: "暮云归远", img: "/styles/huaban-5732702873.jpg", cat: "收藏", color: "暖色调", style: "自然" },
  { id: "s21", name: "春山晓翠", img: "/styles/huaban-6116335698.jpg", cat: "居家", color: "绿色", style: "温馨" },
  { id: "s22", name: "墨韵清欢", img: "/styles/huaban-6492082406.png", cat: "收藏", color: "棕色", style: "高端" },
  { id: "s23", name: "秋林尽染", img: "/styles/huaban-6642590862.jpg", cat: "收藏", color: "暖色调", style: "自然" },
  { id: "s24", name: "碧海蓝天", img: "/styles/huaban-7078605958.png", cat: "居家", color: "绿色", style: "新鲜" },
  { id: "s25", name: "古色古香", img: "/styles/huaban-7123744139.jpg", cat: "收藏", color: "棕色", style: "传统" },
  { id: "s26", name: "繁花似锦", img: "/styles/huaban-7155849030.jpg", cat: "居家", color: "红色", style: "喜庆" },
];

const PRESETS = [
  "茶园直销 1折开抢",
  "爆款好物1折起",
  "超级粉丝节 宠粉送好礼",
  "限时特惠 全场5折",
  "新品首发 抢先体验",
  "年货节 钜惠来袭",
];

const CATS = [
  "全部品类",
  "鹿茸滋补",
  "白酒",
  "中药养生",
  "收藏",
  "食补",
  "滋补",
  "居家",
  "服饰",
  "中式刺绣",
  "桑蚕丝",
  "茶叶",
];
const COLORS = ["全部", "绿色", "红色", "金色", "暖色调", "棕色"];

// AI 生图配置（密钥不硬编码，必须用户输入自己的）
const AI_API_URL = "https://oneapi-comate.baidu-int.com/v1/images/edits";
const AI_MODELS_URL = "https://oneapi-comate.baidu-int.com/v1/models";
const AI_PROMPT = "生成一张类似风格画面3:1的图像，画面颜色、质感要保持一致，画面整体简约而不简单，画面下部三分之一的区域尽量简单，画面元素在画面上部，注意画面平衡，拒绝过多元素，忽略画面所有文案（画面中不能有文字和人物）";
const AI_SIZE = "1536x1024";
const AI_BATCH = 3;

const FONTS = [
  { name: "默认字体", value: "inherit" },
  { name: "FZRuiZHJW_Cu", value: "FZRuiZHJW_Cu" },
  { name: "FZRuiZHJW_Zhong", value: "FZRuiZHJW_Zhong" },
];

export default function ImageEditor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pvRef = useRef<HTMLCanvasElement>(null);

  const [ready, setReady] = useState(false);
  const [fontOk, setFontOk] = useState(false);
  // 图片缓存，避免重复加载
  const imgCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());

  const [tab, setTab] = useState<"ai" | "tpl">("tpl");
  const [f, setF] = useState({ cat: "全部品类", color: "全部" });
  const [showAll, setShowAll] = useState(false);

  // AI 创作模式
  const [aiUploadImg, setAiUploadImg] = useState<string | null>(null);
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiResults, setAiResults] = useState<string[]>([]);
  const [aiSelectedIdx, setAiSelectedIdx] = useState(0);
  const [aiDragOver, setAiDragOver] = useState(false);
  const [aiBaseUrl, setAiBaseUrl] = useState<string | null>(null);
  const [aiUsingBase, setAiUsingBase] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [showTipBubble, setShowTipBubble] = useState(true);
  // 生成历史
  const [aiHistory, setAiHistory] = useState<string[]>([]);
  const [historyOpen, setHistoryOpen] = useState(false);
  // 顶部 API Key
  const [topApiKey, setTopApiKey] = useState("");
  const [topApiKeyOk, setTopApiKeyOk] = useState(false);
  const [topApiVerifying, setTopApiVerifying] = useState(false);
  const [topApiVerifyError, setTopApiVerifyError] = useState<string | null>(null);
  // 风格库
  const [styleCat, setStyleCat] = useState("全部品类");
  const [styleColor, setStyleColor] = useState("全部");
  const [selectedStyleId, setSelectedStyleId] = useState<string | null>(null);

  const [tplIdx, setTplIdx] = useState(58);
  const [logoIdx, setLogoIdx] = useState(1);
  const [text, setText] = useState("茶园直销 1折开抢");
  const [font, setFont] = useState("FZRuiZHJW_Zhong");
  const [fsize, setFsize] = useState(52);
  const [fcolor, setFcolor] = useState("#ffffff");
  const [stroke, setStroke] = useState(false);
  // 文字高级样式
  const [strokeColor, setStrokeColor] = useState("#be871e");
  const [strokeWidth, setStrokeWidth] = useState(8);
  const [gradient, setGradient] = useState(true);
  const [gradColor1, setGradColor1] = useState("#fff2d1");
  const [gradColor2, setGradColor2] = useState("#ffffff");
  const [gradAngle, setGradAngle] = useState(0);   // 角度 0-360
  const [gradStart, setGradStart] = useState(42);     // 起始位置 0-100%
  const [gradEnd, setGradEnd] = useState(53);       // 结束位置 0-100%
  const [innerShadow, setInnerShadow] = useState(false);
  const [innerShadowColor, setInnerShadowColor] = useState("#000000");
  const [innerShadowBlur, setInnerShadowBlur] = useState(4);
  const [projection, setProjection] = useState(true);
  const [projColor, setProjColor] = useState("#3c1c01");
  const [projBlur, setProjBlur] = useState(3);
  const [projOffsetX, setProjOffsetX] = useState(1);
  const [projOffsetY, setProjOffsetY] = useState(1);
  const [projAlpha, setProjAlpha] = useState(69); // 百分比 0-100
  const [textX, setTextX] = useState(50); // 百分比 0-100
  const [textY, setTextY] = useState(83); // 百分比 0-100

  const [logoOpen, setLogoOpen] = useState(false);
  const [titleOpen, setTitleOpen] = useState(false);
  const [settingOpen, setSettingOpen] = useState(false);

  const [dlChk, setDlChk] = useState(false);
  const [dling, setDling] = useState(false);
  const DEFAULT_ZOOM = 1.0;
  const [zoom, setZoom] = useState(DEFAULT_ZOOM);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{
    dragging: boolean;
    sx: number; sy: number; ox: number; oy: number;
  }>({ dragging: false, sx: 0, sy: 0, ox: 0, oy: 0 });
  const boardRef = useRef<HTMLDivElement>(null);

  const resetView = () => {
    setZoom(DEFAULT_ZOOM);
    setOffset({ x: 0, y: 0 });
  };

  const onBoardMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest("[data-no-drag]")) return;
    dragRef.current = {
      dragging: true,
      sx: e.clientX,
      sy: e.clientY,
      ox: offset.x,
      oy: offset.y,
    };
  };
  const onBoardMouseMove = (e: React.MouseEvent) => {
    if (!dragRef.current.dragging) return;
    const dx = e.clientX - dragRef.current.sx;
    const dy = e.clientY - dragRef.current.sy;
    setOffset({ x: dragRef.current.ox + dx, y: dragRef.current.oy + dy });
  };
  const endDrag = () => { dragRef.current.dragging = false; };
  const onBoardWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = -e.deltaY;
    const oldZoom = zoom;
    let newZoom = oldZoom * (delta > 0 ? 1.1 : 1 / 1.1);
    newZoom = Math.max(0.1, Math.min(newZoom, 5));
    const rect = boardRef.current?.getBoundingClientRect();
    if (!rect) return setZoom(newZoom);
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const r = newZoom / oldZoom;
    const nx = (mx - cx) * (1 - r) + offset.x * r;
    const ny = (my - cy) * (1 - r) + offset.y * r;
    setOffset({ x: nx, y: ny });
    setZoom(newZoom);
  };

  const tpl = TEMPLATES[tplIdx];
  const logo = LOGOS[logoIdx];

  const loadImg = useCallback((src: string) => {
    const cache = imgCacheRef.current;
    if (cache.has(src)) return Promise.resolve(cache.get(src)!);
    return new Promise<HTMLImageElement>((res, rej) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => { cache.set(src, img); res(img); };
      img.onerror = rej;
      img.src = src;
    });
  }, []);

  // AI 上传处理
  const handleAiUpload = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      setAiUploadImg(reader.result as string);
      setAiResults([]);
      setAiError(null);
    };
    reader.readAsDataURL(file);
  }, []);

  // 验证 API 密钥有效性（调用 /v1/models 检查）
  const verifyApiKey = useCallback(async (apiKey: string): Promise<{ valid: boolean; error?: string }> => {
    try {
      const resp = await fetch(AI_MODELS_URL, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
        },
      });
      if (resp.ok) {
        return { valid: true };
      } else {
        const errText = await resp.text().catch(() => "");
        if (resp.status === 401 || resp.status === 403) {
          return { valid: false, error: "密钥无效或已过期" };
        } else {
          return { valid: false, error: `验证失败(${resp.status})` };
        }
      }
    } catch (err: any) {
      return { valid: false, error: "网络错误，请检查连接" };
    }
  }, []);

  // 触发顶部 API Key 验证流程
  const triggerTopApiVerify = useCallback(async () => {
    const key = topApiKey.trim();
    if (key.length <= 5) return;
    setTopApiVerifying(true);
    setTopApiVerifyError(null);
    const result = await verifyApiKey(key);
    setTopApiVerifying(false);
    if (result.valid) {
      setTopApiKeyOk(true);
      try { localStorage.setItem("api-key-top", key); } catch {}
    } else {
      const errMsg = result.error || "验证失败";
      setTopApiVerifyError(errMsg);
      setTopApiKey(errMsg); // 错误文字写回输入框代替密钥
      setTopApiKeyOk(false);
    }
  }, [topApiKey, verifyApiKey]);

  // AI 生图（直接图生图：把参考图+关键词发给gpt-image-2）
  const handleAiGenerate = useCallback(async () => {
    // 优先使用风格库选中的图，其次使用上传图
    const selectedStyle = STYLE_LIBRARY.find(s => s.id === selectedStyleId);
    const refSource = selectedStyle?.img || aiUploadImg;
    if (!refSource || aiGenerating) return;

    // 必须使用用户输入并验证通过的有效密钥
    const userApiKey = topApiKeyOk ? topApiKey.trim() : "";
    if (!userApiKey) {
      setAiError("请先在页面右上角输入并验证您的API密钥");
      return;
    }

    setShowTipBubble(false);
    setAiGenerating(true);
    setAiError(null);
    setAiResults([]);
    setAiSelectedIdx(0);
    try {
      // 将参考图像转为Blob，用于multipart上传
      const imgResp = await fetch(refSource);
      const imgBlob = await imgResp.blob();
      const imgFile = new File([imgBlob], "reference.png", { type: imgBlob.type || "image/png" });

      // 并行发起3次请求
      const makeCall = async (): Promise<string> => {
        const formData = new FormData();
        formData.append("model", "gpt-image-2");
        formData.append("prompt", AI_PROMPT);
        formData.append("size", AI_SIZE);
        formData.append("image", imgFile);

        const resp = await fetch(AI_API_URL, {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${userApiKey}`,
          },
          body: formData,
        });
        if (!resp.ok) {
          const errText = await resp.text();
          // 鉴权失败时同步更新顶部密钥状态
          if (resp.status === 401 || resp.status === 403) {
            setTopApiKeyOk(false);
            const errMsg = "密钥无效或已过期，请重新输入";
            setTopApiVerifyError(errMsg);
            setTopApiKey(errMsg);
          }
          throw new Error(`API错误 ${resp.status}: ${errText}`);
        }
        const data = await resp.json();
        if (Array.isArray(data.data) && data.data.length > 0) {
          const item = data.data[0];
          if (item.b64_json) return `data:image/png;base64,${item.b64_json}`;
          if (item.url) return item.url;
        }
        throw new Error("未获取到生成的图像");
      };

      const results = await Promise.all(Array.from({ length: AI_BATCH }, () => makeCall()));
      setAiResults(results);
      setAiHistory(prev => [...results, ...prev]);
      setAiSelectedIdx(0);
      setAiBaseUrl(results[0]);
      setAiUsingBase(true);
    } catch (err: any) {
      setAiError(err.message || "生成失败，请重试");
    } finally {
      setAiGenerating(false);
    }
  }, [aiUploadImg, aiGenerating, selectedStyleId, topApiKeyOk, topApiKey]);

  // 选择AI生成结果
  const selectAiResult = useCallback((idx: number) => {
    setAiSelectedIdx(idx);
    setAiBaseUrl(aiResults[idx]);
    setAiUsingBase(true);
  }, [aiResults]);

  const selectHistoryImg = useCallback((url: string) => {
    setAiBaseUrl(url);
    setAiUsingBase(true);
    // 同步到当前 batch，如果存在的话
    const existingIdx = aiResults.indexOf(url);
    if (existingIdx >= 0) {
      setAiSelectedIdx(existingIdx);
    }
  }, [aiResults]);

  useEffect(() => {
    (async () => {
      try {
        const f1 = new FontFace("FZRuiZHJW_Cu", "url('/fonts/FZRuiZHJW_Cu.TTF')");
        const f2 = new FontFace("FZRuiZHJW_Zhong", "url('/fonts/FZRuiZHJW_Zhong.TTF')");
        await Promise.all([f1.load(), f2.load()]);
        document.fonts.add(f1);
        document.fonts.add(f2);
        await document.fonts.ready;
      } catch {}
      setFontOk(true);
    })();

    // 页面加载时从 localStorage 读取已保存的密钥并自动验证
    (async () => {
      try {
        const savedKey = localStorage.getItem("api-key-top");
        if (savedKey && savedKey.trim().length > 5) {
          setTopApiKey(savedKey);
          setTopApiVerifying(true);
          const result = await verifyApiKey(savedKey.trim());
          setTopApiVerifying(false);
          if (result.valid) {
            setTopApiKeyOk(true);
            setTopApiVerifyError(null);
          } else {
            // 已保存的密钥失效，清空
            setTopApiKeyOk(false);
            setTopApiVerifyError(result.error || null);
            try { localStorage.removeItem("api-key-top"); } catch {}
          }
        }
      } catch {}
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const draw = useCallback(async () => {
    const cv = canvasRef.current;
    if (!cv) return;
    // 使用离屏canvas双缓冲，避免逐帧绘制造成的闪烁
    const oc = document.createElement("canvas");
    oc.width = CANVAS_W; oc.height = CANVAS_H;
    const octx = oc.getContext("2d")!;

    // 1) 底层图 + 遮罩
    const baseSrc = tab === "ai" && aiUsingBase && aiBaseUrl ? aiBaseUrl : tpl.img;
    const base = await loadImg(baseSrc);
    const mask = await loadImg(MASK);
    const mc = document.createElement("canvas");
    mc.width = CANVAS_W; mc.height = CANVAS_H;
    const mctx = mc.getContext("2d")!;
    mctx.drawImage(base, 0, 0, CANVAS_W, CANVAS_H);
    mctx.globalCompositeOperation = "destination-in";
    mctx.drawImage(mask, 0, 0, CANVAS_W, CANVAS_H);
    mctx.globalCompositeOperation = "source-over";
    octx.drawImage(mc, 0, 0);

    // 2) LOGO层
    try {
      const logoImg = await loadImg(logo.src);
      octx.drawImage(logoImg, 0, 0, CANVAS_W, CANVAS_H);
    } catch {}

    // 3) 文字层 - 先画投影，再画描边，最后画填充（投影层独立绘制，可靠生效）
    octx.save();
    const stack = font && font !== "inherit"
      ? `"${font}", "PingFang SC", "Microsoft YaHei", sans-serif`
      : `"PingFang SC", "Microsoft YaHei", sans-serif`;
    const fontStr = `bold ${fsize}px ${stack}`;
    octx.font = fontStr;
    octx.textAlign = "center";
    octx.textBaseline = "middle";
    const tx = CANVAS_W * (textX / 100);
    const ty = CANVAS_H * (textY / 100);

    // 投影层（独立离屏canvas + filter blur 绘制阴影，不依赖shadow API）
    if (projection) {
      const pad = projBlur + Math.max(Math.abs(projOffsetX), Math.abs(projOffsetY)) + 16;
      const pc = document.createElement("canvas");
      pc.width = CANVAS_W + pad * 2;
      pc.height = CANVAS_H + pad * 2;
      const pctx = pc.getContext("2d")!;
      pctx.save();
      pctx.font = fontStr;
      pctx.textAlign = "center";
      pctx.textBaseline = "middle";
      (pctx as any).filter = projBlur > 0 ? `blur(${projBlur}px)` : "none";
      pctx.globalAlpha = projAlpha / 100;
      pctx.fillStyle = projColor;
      const stx = tx + pad + projOffsetX;
      const sty = ty + pad + projOffsetY;
      if (stroke) {
        pctx.strokeStyle = projColor;
        pctx.lineWidth = strokeWidth;
        pctx.lineJoin = "round";
        pctx.strokeText(text, stx, sty);
      }
      pctx.fillText(text, stx, sty);
      pctx.restore();
      octx.drawImage(pc, -pad, -pad);
    }

    // 描边
    if (stroke) {
      octx.strokeStyle = strokeColor;
      octx.lineWidth = strokeWidth;
      octx.lineJoin = "round";
      octx.strokeText(text, tx, ty);
    }

    if (gradient) {
      // 根据角度计算渐变起止点：0°=从下到上, 90°=从左到右, 180°=从上到下, 270°=从右到左
      const rad = (gradAngle * Math.PI) / 180;
      const half = Math.max(fsize * 2, 200); // 渐变范围半径
      const dx = Math.sin(rad) * half;
      const dy = -Math.cos(rad) * half;
      const gStart = gradStart / 100;
      const gEnd = gradEnd / 100;
      const gx0 = tx - dx + (dx * 2 * gStart);
      const gy0 = ty - dy + (dy * 2 * gStart);
      const gx1 = tx - dx + (dx * 2 * gEnd);
      const gy1 = ty - dy + (dy * 2 * gEnd);
      const grad = octx.createLinearGradient(gx0, gy0, gx1, gy1);
      grad.addColorStop(0, gradColor1);
      grad.addColorStop(1, gradColor2);
      octx.fillStyle = grad;
    } else {
      octx.fillStyle = stroke ? "#fff5cc" : fcolor;
    }

    if (innerShadow) {
      octx.save();
      octx.shadowColor = innerShadowColor;
      octx.shadowBlur = innerShadowBlur;
      octx.shadowOffsetX = 0;
      octx.shadowOffsetY = 0;
      octx.fillStyle = innerShadowColor;
      octx.fillText(text, tx, ty);
      octx.restore();
      octx.fillStyle = gradient
        ? (() => {
            const rad = (gradAngle * Math.PI) / 180;
            const half = Math.max(fsize * 2, 200);
            const dx = Math.sin(rad) * half;
            const dy = -Math.cos(rad) * half;
            const gStart = gradStart / 100;
            const gEnd = gradEnd / 100;
            const gx0 = tx - dx + (dx * 2 * gStart);
            const gy0 = ty - dy + (dy * 2 * gStart);
            const gx1 = tx - dx + (dx * 2 * gEnd);
            const gy1 = ty - dy + (dy * 2 * gEnd);
            const g2 = octx.createLinearGradient(gx0, gy0, gx1, gy1);
            g2.addColorStop(0, gradColor1);
            g2.addColorStop(1, gradColor2);
            return g2;
          })()
        : (stroke ? "#fff5cc" : fcolor);
    }

    octx.shadowColor = "transparent";
    octx.shadowBlur = 0;
    octx.shadowOffsetX = 0;
    octx.shadowOffsetY = 0;
    octx.fillText(text, tx, ty);
    octx.restore();

    // 最后一次性把离屏canvas贴到可见canvas，一次性像素传输，无闪烁
    const ctx = cv.getContext("2d")!;
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.drawImage(oc, 0, 0);
  }, [tpl, logo, text, font, fsize, fcolor, stroke, strokeColor, strokeWidth,
      gradient, gradColor1, gradColor2, gradAngle, gradStart, gradEnd,
      innerShadow, innerShadowColor, innerShadowBlur,
      projection, projColor, projBlur, projOffsetX, projOffsetY, projAlpha, textX, textY, loadImg,
      aiUsingBase, aiBaseUrl, tab]);

  const drawPv = useCallback(async () => {
    const cv = pvRef.current;
    if (!cv) return;
    // 双缓冲：先在离屏canvas画完再一次性贴出
    const oc = document.createElement("canvas");
    oc.width = PREVIEW_W; oc.height = PREVIEW_H;
    const octx = oc.getContext("2d")!;

    // 1) 底层图
    const btm = await loadImg("/preview/直播间效果底层图.png");
    octx.drawImage(btm, 0, 0, PREVIEW_W, PREVIEW_H);
    // 2) 中间画布内容（顶对齐）
    const src = canvasRef.current;
    if (src) {
      const s = PREVIEW_W / CANVAS_W;
      octx.drawImage(src, 0, 0, PREVIEW_W, CANVAS_H * s);
    }
    // 3) 顶层图
    try {
      const top = await loadImg("/preview/直播间效果顶层图.png");
      const tx = (PREVIEW_W - top.width) / 2;
      const ty = (PREVIEW_H - top.height) / 2;
      octx.drawImage(top, tx, ty);
    } catch {}

    const ctx = cv.getContext("2d")!;
    ctx.clearRect(0, 0, PREVIEW_W, PREVIEW_H);
    ctx.drawImage(oc, 0, 0);
  }, [loadImg]);

  const renderAll = useCallback(async () => {
    await draw();
    await drawPv();
  }, [draw, drawPv]);

  useEffect(() => { setReady(true); }, []);
  useEffect(() => {
    if (ready && fontOk) renderAll();
  }, [ready, fontOk, renderAll, aiUsingBase, aiBaseUrl]);

  useEffect(() => {
    if (ready && fontOk) {
      const t = setTimeout(() => drawPv(), 200);
      return () => clearTimeout(t);
    }
  }, [ready, fontOk, drawPv, tplIdx, logoIdx, text, font, fsize, stroke, strokeColor, strokeWidth,
      gradient, gradColor1, gradColor2, gradAngle, gradStart, gradEnd,
      innerShadow, innerShadowColor, innerShadowBlur,
      projection, projColor, projBlur, projOffsetX, projOffsetY, projAlpha, textX, textY,
      aiUsingBase, aiBaseUrl]);

  const doDl = async () => {
    if (dling) return;
    setDling(true);
    try {
      const cv = canvasRef.current;
      const pv = pvRef.current;
      if (cv) {
        const a = document.createElement("a");
        a.download = `画布_${Date.now()}.png`;
        a.href = cv.toDataURL("image/png");
        a.click();
      }
      if (dlChk && pv) {
        await new Promise((r) => setTimeout(r, 250));
        const a2 = document.createElement("a");
        a2.download = `直播间预览_${Date.now()}.png`;
        a2.href = pv.toDataURL("image/png");
        a2.click();
      }
    } finally {
      setTimeout(() => setDling(false), 400);
    }
  };

  // 模版库：按品类筛选
  const shown = TEMPLATES.filter(t =>
    (f.cat === "全部品类" || t.cat === f.cat) &&
    (f.color === "全部" || t.color === f.color)
  );

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-white text-[#1f2937] select-none relative">
      {/* Header */}
      <header className="h-[56px] bg-white flex items-center justify-between px-4 shrink-0 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <img src="/brand/FIN FLOW.png" alt="logo" className="h-[28px] w-auto object-contain" />
          <div className="w-[1px] h-[20px] bg-gray-300" />
          <span className="text-[15px] font-semibold text-gray-900">直播间顶氛围工具</span>
        </div>
        <div className="flex items-center gap-1">
          {/* 顶部 API Key 胶囊控件 */}
          <div
            className={`flex items-center h-[34px] bg-gray-100 rounded-full overflow-hidden p-[3px] transition-all duration-500 ease-out ${
              topApiKeyOk ? "w-[130px]" : "w-[210px]"
            }`}
          >
            {/* 左侧渐变按钮：点击获取 / 正在验证 / API接口正常 */}
            <div
              className="h-full flex items-center justify-center gap-1 text-white font-semibold whitespace-nowrap overflow-hidden transition-all duration-500 ease-out shrink-0"
              style={{
                background: "linear-gradient(170deg, #000000 0%, #1E0072 55%, #2980FF 100%)",
                width: topApiKeyOk ? "100%" : "102px",
                borderRadius: "9999px",
                paddingLeft: topApiKeyOk ? "14px" : "10px",
                paddingRight: topApiKeyOk ? "14px" : "10px",
              }}
            >
              {topApiKeyOk ? (
                <span className="text-[12px]">API接口正常</span>
              ) : topApiVerifying ? (
                <div className="flex items-center gap-1">
                  <Loader2 className="w-[12px] h-[12px] animate-spin" />
                  <span className="text-[12px]">正在验证</span>
                </div>
              ) : (
                <button
                  onClick={() => window.open("https://oneapi-comate.baidu-int.com/mine", "_blank")}
                  className="flex items-center gap-1"
                  disabled={topApiVerifying}
                >
                  <Key className="w-[12px] h-[12px]" strokeWidth={2} />
                  <span className="text-[12px]">点击获取</span>
                </button>
              )}
            </div>

            {/* 右侧输入框：仅在未激活时显示；错误状态下文字变红，type改为text显示错误信息 */}
            {!topApiKeyOk && (
              <input
                type={topApiVerifyError ? "text" : "password"}
                value={topApiKey}
                onChange={(e) => {
                  setTopApiKey(e.target.value);
                  if (topApiVerifyError) setTopApiVerifyError(null);
                }}
                onFocus={() => {
                  // 点击输入框时，如果当前显示错误信息，自动清空以便重新输入
                  if (topApiVerifyError) {
                    setTopApiKey("");
                    setTopApiVerifyError(null);
                  }
                }}
                onBlur={() => {
                  if (!topApiVerifying && topApiKey.trim().length > 5 && !topApiVerifyError) {
                    triggerTopApiVerify();
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !topApiVerifying && topApiKey.trim().length > 5 && !topApiVerifyError) {
                    triggerTopApiVerify();
                  }
                }}
                placeholder="请输入API密钥"
                disabled={topApiVerifying}
                className={`flex-1 min-w-0 h-full bg-transparent pr-1.5 pl-1 text-[12px] outline-none border-none disabled:opacity-50 ${
                  topApiVerifyError ? "text-red-500" : "text-gray-500 placeholder-gray-400"
                }`}
              />
            )}
          </div>

          <button className="w-[36px] h-[36px] rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-50 transition">
            <HelpCircle className="w-[18px] h-[18px]" strokeWidth={1.8} />
          </button>
          <button className="w-[36px] h-[36px] rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-50 transition">
            <Moon className="w-[18px] h-[18px]" strokeWidth={1.8} />
          </button>
          <button
            onClick={() => setSettingOpen(!settingOpen)}
            className="w-[36px] h-[36px] rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-50 transition"
          >
            <Settings className="w-[18px] h-[18px]" strokeWidth={1.8} />
          </button>
        </div>
      </header>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden min-h-0">
        {/* LEFT PANEL */}
        <aside className="w-[232px] bg-white flex flex-col shrink-0 border-r border-gray-100 min-h-0">
          {/* Tabs - 滑动切换 */}
          <div className="relative flex gap-1 px-3 pt-3">
            <div className="relative flex w-full bg-gray-100 rounded-[8px] p-[3px]">
              {/* 滑块 */}
              <div
                className="absolute top-[3px] left-[3px] h-[34px] w-[calc(50%-3px)] rounded-[8px] bg-[#1a1a1a] transition-transform duration-300 ease-out"
                style={{ transform: tab === "ai" ? "translateX(0)" : "translateX(100%)" }}
              />
              <button
                onClick={() => setTab("ai")}
                className={`relative z-10 flex-1 h-[34px] rounded-[8px] text-[13px] font-medium flex items-center justify-center gap-1.5 transition-colors duration-300 ${
                  tab === "ai" ? "text-white" : "text-gray-500"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                AI创作
              </button>
              <button
                onClick={() => setTab("tpl")}
                className={`relative z-10 flex-1 h-[34px] rounded-[8px] text-[13px] font-medium flex items-center justify-center gap-1.5 transition-colors duration-300 ${
                  tab === "tpl" ? "text-white" : "text-gray-500"
                }`}
              >
                <Video className="w-3.5 h-3.5" />
                模版库
              </button>
            </div>
          </div>

          <div className={`flex-1 flex flex-col overflow-hidden min-h-0 pt-3 ${tab === "tpl" ? "" : "hidden"}`}>
              {/* Header row */}
              <div className="px-3 pb-2 flex items-center justify-between">
                <span className="text-[13px] font-semibold text-gray-900">
                  <span className="text-red-500 mr-0.5">*</span>模版库
                </span>
                <button
                  onClick={() => setShowAll(!showAll)}
                  className="text-[11px] text-gray-500 hover:text-gray-700 px-2 py-0.5 rounded border border-gray-200 bg-white"
                >
                  查看全部
                </button>
              </div>

              {/* Filters - 模版库按品类和颜色筛选 */}
              <div className="px-3 pb-2 flex gap-2">
                <div className="flex-1 min-w-0">
                  <Fbtn label="全部品类" opts={CATS} val={f.cat} onChange={(v) => setF({ ...f, cat: v })} />
                </div>
                <div className="flex-1 min-w-0">
                  <Fbtn label="颜色分类" opts={COLORS} val={f.color} onChange={(v) => setF({ ...f, color: v })} />
                </div>
              </div>

              {/* Templates Grid */}
              <div className="flex-1 overflow-y-auto px-3 pb-3">
                <div className="grid grid-cols-2 gap-[6px]">
                  {shown.map((item) => {
                    const idx = TEMPLATES.findIndex((t) => t.id === item.id);
                    const sel = tplIdx === idx;
                    return (
                      <button
                        key={item.id}
                        onClick={() => setTplIdx(idx)}
                        className={`relative aspect-[4/3] rounded-[6px] transition cursor-pointer p-[2px] ${
                          sel
                            ? "bg-blue-500"
                            : "bg-transparent"
                        }`}
                      >
                        <div className="w-full h-full rounded-[4px] overflow-hidden bg-white">
                          <img
                            src={item.img}
                            alt=""
                            className="w-full h-full object-cover"
                            draggable={false}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

          <div className={`flex flex-col overflow-hidden min-h-0 pt-3 ${tab === "ai" ? "" : "hidden"}`}>
              {/* 上传风格图 */}
              <div className="px-3">
                <div className="text-[12px] font-medium text-gray-600 mb-1.5">
                  <span className="text-purple-500 mr-0.5">*</span>上传风格图
                </div>
                <div
                  className={`relative rounded-[10px] border-2 border-dashed transition cursor-pointer overflow-hidden flex items-center justify-center ${
                    aiDragOver ? "border-blue-500 bg-blue-50" : "border-gray-300 bg-white hover:border-gray-400"
                  }`}
                  style={{ height: "112px" }}
                  onDragOver={(e) => { e.preventDefault(); setAiDragOver(true); }}
                  onDragLeave={() => setAiDragOver(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setAiDragOver(false);
                    const file = e.dataTransfer.files[0];
                    if (file) {
                      handleAiUpload(file);
                      setSelectedStyleId(null);
                    }
                  }}
                  onClick={() => {
                    const input = document.createElement("input");
                    input.type = "file";
                    input.accept = "image/*";
                    input.onchange = (e) => {
                      const file = (e.target as HTMLInputElement).files?.[0];
                      if (file) {
                        handleAiUpload(file);
                        setSelectedStyleId(null);
                      }
                    };
                    input.click();
                  }}
                >
                  {aiUploadImg && !selectedStyleId ? (
                    <div className="relative w-full h-full">
                      <img src={aiUploadImg} className="w-full h-full object-cover" alt="上传图像" />
                      <button
                        onClick={(e) => { e.stopPropagation(); setAiUploadImg(null); setAiResults([]); setAiUsingBase(false); }}
                        className="absolute top-1 right-1 w-5 h-5 flex items-center justify-center bg-black/60 hover:bg-black rounded-full text-white transition"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ) : selectedStyleId ? (
                    <div className="relative w-full h-full">
                      {(() => {
                        const s = STYLE_LIBRARY.find(x => x.id === selectedStyleId);
                        if (!s) return null;
                        return (
                          <>
                            <img src={s.img} className="w-full h-full object-cover" alt={s.name} />
                            <button
                              onClick={(e) => { e.stopPropagation(); setSelectedStyleId(null); setAiResults([]); setAiUsingBase(false); }}
                              className="absolute top-1 right-1 w-5 h-5 flex items-center justify-center bg-black/60 hover:bg-black rounded-full text-white transition"
                            >
                              <X className="w-3 h-3" />
                            </button>
                            <div className="absolute bottom-1 left-1 px-1.5 py-0.5 bg-black/50 rounded text-[10px] text-white">
                              风格库 · {s.name}
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center text-gray-400">
                      <Upload className="w-5 h-5 mb-1" strokeWidth={1.5} />
                      <p className="text-[12px]">点击&拖拽上传</p>
                    </div>
                  )}
                </div>
              </div>

              {/* 风格库 */}
              <div className="px-3 mt-4 min-h-[280px] flex flex-col">
                <div className="flex items-center justify-between mb-1.5">
                  <div className="text-[12px] font-medium text-gray-600">
                    <span className="text-purple-500 mr-0.5">*</span>风格库
                  </div>
                  <button className="text-[11px] text-gray-400 hover:text-gray-600 px-2 py-0.5 border border-gray-200 rounded transition">
                    查看全部
                  </button>
                </div>

                {/* 筛选器 */}
                <div className="pb-2 flex gap-2">
                  <div className="flex-1 min-w-0">
                    <Fbtn label="全部品类" opts={CATS} val={styleCat} onChange={setStyleCat} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <Fbtn label="颜色分类" opts={COLORS} val={styleColor} onChange={setStyleColor} />
                  </div>
                </div>

                {/* 风格库网格 */}
                <div className="flex-1 overflow-y-auto pr-1 -mr-1">
                  <div className="grid grid-cols-2 gap-1.5 pb-2">
                    {(() => {
                      const filtered = STYLE_LIBRARY.filter(s =>
                        (styleCat === "全部品类" || s.cat === styleCat) &&
                        (styleColor === "全部" || s.color === styleColor)
                      );
                      return filtered.map(s => {
                        const sel = selectedStyleId === s.id;
                        return (
                          <button
                            key={s.id}
                            onClick={() => {
                              setSelectedStyleId(s.id);
                              setAiUploadImg(null);
                              setAiResults([]);
                            }}
                            className={`relative aspect-[3/2] rounded-[8px] transition flex-shrink-0 p-[2px] ${
                            sel
                              ? "bg-blue-500"
                              : "bg-transparent"
                          }`}
                          >
                            {/* 内层容器：白间隙 + 图片（1px白间隙由外层p-[3px]中最内1px透出白底实现） */}
                            <div className="w-full h-full rounded-[6px] overflow-hidden bg-white">
                              <img src={s.img} className="w-full h-full object-cover" alt={s.name} />
                            </div>
                            {sel && (
                              <div className="absolute top-[5px] right-[5px] w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                                <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />
                              </div>
                            )}
                          </button>
                        );
                      });
                    })()}
                  </div>
                </div>
              </div>

              {/* AI生成按钮（黑色） */}
              <div className="px-3 mt-3 pb-3">
                {showTipBubble && topApiKeyOk && (
                  <div className="relative z-10 mb-[-6px] mx-auto w-fit">
                    <div className="px-2 py-0.5 bg-[#EAFF21] text-gray-800 text-[10px] rounded-full whitespace-nowrap">
                      选定/上传风格后点击
                    </div>
                    <div className="absolute left-1/2 -translate-x-1/2 -bottom-[3px] w-1.5 h-1.5 bg-[#EAFF21] rotate-45" />
                  </div>
                )}
                {!topApiKeyOk && !aiError && (
                  <p className="text-[11px] text-amber-600 mb-1.5 text-center">
                    请先在页面右上角输入并验证API密钥
                  </p>
                )}
                {aiError && (
                  <p className="text-[11px] text-red-500 mb-1.5 text-center">{aiError}</p>
                )}
                {(() => {
                  const hasRef = selectedStyleId || aiUploadImg;
                  const canGenerate = hasRef && aiGenerating ? true : (hasRef && topApiKeyOk && !aiGenerating);
                  const disabled = !hasRef || !topApiKeyOk || aiGenerating;
                  return (
                    <button
                      onClick={handleAiGenerate}
                      disabled={disabled}
                      title={!topApiKeyOk ? "请先在页面右上角输入并验证您的API密钥" : (!hasRef ? "请先选择风格或上传参考图" : "")}
                      className={`w-full h-[48px] rounded-[10px] font-semibold text-[15px] flex items-center justify-center gap-1.5 transition text-white ${
                        disabled
                          ? "bg-gray-400 cursor-not-allowed"
                          : "text-white"
                      }`}
                      style={
                        disabled
                          ? undefined
                          : { background: "linear-gradient(170deg, #000000 0%, #1E0072 55%, #2980FF 100%)" }
                      }
                    >
                      {aiGenerating ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          AI生成中...
                        </>
                      ) : !topApiKeyOk ? (
                        <>
                          请先配置API密钥
                          <Key className="w-4 h-4" strokeWidth={2} />
                        </>
                      ) : (
                        <>
                          AI生成
                          <StarIcon className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  );
                })()}
              </div>
            </div>
        </aside>

        {/* CENTER CANVAS AREA */}
        <main className="flex-1 flex flex-col bg-dot-area overflow-hidden min-h-0">
          {/* Infinite Board Area (drag + wheel zoom) */}
          <div
            ref={boardRef}
            onMouseDown={onBoardMouseDown}
            onMouseMove={onBoardMouseMove}
            onMouseUp={endDrag}
            onMouseLeave={endDrag}
            onWheel={onBoardWheel}
            className="flex-1 relative overflow-hidden min-h-0 cursor-grab active:cursor-grabbing select-none"
          >
            {/* Floating controls - not affected by zoom/pan */}
            <div className="absolute top-3 left-3 z-20 flex items-center gap-2" onMouseDown={(e) => e.stopPropagation()}>
              <TplSel
                val={TEMPLATES[tplIdx].id}
                onChange={(id) => setTplIdx(TEMPLATES.findIndex((t) => t.id === id))}
              />
              <button
                onClick={resetView}
                title="恢复默认位置"
                className="w-[40px] h-[36px] flex items-center justify-center bg-white border border-gray-200 rounded-[8px] text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition outline-none focus:outline-none"
              >
                <Crosshair className="w-[18px] h-[18px]" strokeWidth={1.8} />
              </button>
            </div>

            {/* 右上角：生成历史按钮 */}
            <div className="absolute top-3 right-3 z-20" onMouseDown={(e) => e.stopPropagation()}>
              <div className="relative">
                <button
                  onClick={() => setHistoryOpen(!historyOpen)}
                  title="生成历史"
                  className="w-[40px] h-[36px] flex items-center justify-center bg-white border border-gray-200 rounded-[8px] text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition outline-none focus:outline-none"
                >
                  <History className="w-[18px] h-[18px]" strokeWidth={1.8} />
                </button>

                {/* 展开的历史面板 */}
                {historyOpen && (
                  <div className="absolute top-[44px] right-0 bg-white rounded-[12px] shadow-[0_4px_24px_rgba(0,0,0,0.08)] border border-gray-100 p-3 z-30"
                    style={{ width: "520px" }}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="text-[13px] font-medium text-gray-800">生成历史</div>
                      {aiHistory.length > 0 && (
                        <button
                          onClick={() => setAiHistory([])}
                          className="text-[11px] text-gray-400 hover:text-gray-600 transition"
                        >
                          清空
                        </button>
                      )}
                    </div>
                    {aiHistory.length === 0 ? (
                      <div className="py-10 flex flex-col items-center justify-center text-gray-400">
                        <History className="w-8 h-8 mb-2 opacity-40" strokeWidth={1.5} />
                        <div className="text-[12px]">暂无生成记录</div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-3 gap-2 max-h-[280px] overflow-y-auto pr-1">
                        {aiHistory.map((url, i) => {
                          const isCur = aiUsingBase && aiBaseUrl === url;
                          return (
                            <div
                              key={`${url.substring(url.length - 20)}-${i}`}
                              className={`relative rounded-[6px] transition aspect-[3/1] group p-[2px] ${
                                isCur
                                  ? "bg-blue-500"
                                  : "bg-transparent"
                              }`}
                            >
                              {/* 内层容器：承载所有内容、1px白间隙+图片，所有absolute定位参考系改到这里 */}
                              <div className="relative w-full h-full rounded-[4px] overflow-hidden bg-white">
                                <button
                                  onClick={() => selectHistoryImg(url)}
                                  className="absolute inset-0 w-full h-full"
                                >
                                  <img src={url} className="w-full h-full object-cover" alt={`历史 ${i + 1}`} />
                                </button>
                                {isCur && (
                                  <div className="absolute top-[2px] right-[2px] w-3.5 h-3.5 bg-blue-500 rounded-full flex items-center justify-center">
                                    <Check className="w-2 h-2 text-white" strokeWidth={3} />
                                  </div>
                                )}
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    const a = document.createElement("a");
                                    a.href = url;
                                    a.download = `ai-history-${i + 1}.png`;
                                    a.click();
                                  }}
                                  className="absolute bottom-[2px] right-[2px] w-5 h-5 flex items-center justify-center bg-black/50 hover:bg-black text-white rounded-full opacity-0 group-hover:opacity-100 transition"
                                  title="下载"
                                >
                                  <Download className="w-2.5 h-2.5" strokeWidth={2} />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Canvas & Input Card wrapper, offset + scaled */}
            <div
              className="absolute inset-0 flex items-center justify-center"
              style={{
                transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
                transformOrigin: "center center",
                willChange: "transform",
              }}
            >
              <div className="flex flex-col items-center" style={{ minWidth: CANVAS_W, minHeight: CANVAS_H }}>
                {/* Canvas */}
                <div
                  className="rounded-lg overflow-hidden bg-white"
                  style={{ width: CANVAS_W, height: CANVAS_H }}
                >
                  <canvas
                    ref={canvasRef}
                    width={CANVAS_W}
                    height={CANVAS_H}
                    style={{ width: CANVAS_W, height: CANVAS_H, display: "block", pointerEvents: "none" }}
                  />
                </div>

                {/* AI生成结果区 - 仅在AI模式下显示 */}
                {tab === "ai" && (aiGenerating || aiResults.length > 0) && (
                  <div data-no-drag className="mt-2">
                    <div className="flex gap-2">
                      {/* 生成中状态：3张卡片，第1张白底"生成中"，后2张如果有结果显示结果否则空占位 */}
                      {Array.from({ length: AI_BATCH }).map((_, i) => {
                        const hasResult = !aiGenerating && aiResults[i];
                        const isSelected = !aiGenerating && aiSelectedIdx === i;

                        // 生成中：3张卡片都为白底"生成中 ✦"，渐变描边+星星呼吸
                        if (aiGenerating) {
                          return (
                            <div
                              key={`loading-${i}`}
                              className="gen-card-border"
                              style={{ width: 180, height: 60 }}
                            >
                              <div className="gen-card-inner">
                                <span className="text-[13px] text-gray-700 flex items-center gap-1">
                                  生成中
                                  <StarIcon className="w-4 h-4 animate-star-breathe" style={{ color: '#A596FF' }} />
                                </span>
                              </div>
                            </div>
                          );
                        }

                        // 有结果的图
                        if (hasResult) {
                          return (
                            <button
                              key={`result-${i}`}
                              data-no-drag
                              onClick={() => selectAiResult(i)}
                              className={`relative rounded-[8px] cursor-pointer transition p-[2px] ${
                                isSelected
                                  ? "bg-blue-500"
                                  : "bg-transparent"
                              }`}
                              style={{ width: 180, height: 60 }}
                            >
                              <div className="relative w-full h-full rounded-[6px] overflow-hidden bg-white">
                                <img src={aiResults[i]} className="w-full h-full object-cover" alt={`AI生成结果 ${i + 1}`} />
                                {isSelected && (
                                  <div className="absolute top-[2px] right-[2px] w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                                    <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />
                                  </div>
                                )}
                              </div>
                            </button>
                          );
                        }

                        return null;
                      })}

                      {/* 生成中时，如果已经有部分结果追加到后面 */}
                      {aiGenerating && aiResults.length > 0 && aiResults.map((url, idx) => {
                        // 避免上面已渲染，这里从第1个索引之后显示（仅用于补充）
                        if (idx === 0) return null;
                        return (
                          <button
                            key={`partial-${idx}`}
                            data-no-drag
                            onClick={() => selectAiResult(idx)}
                            className="relative rounded-[8px] overflow-hidden cursor-pointer border border-gray-200 hover:border-gray-400 transition"
                            style={{ width: 180, height: 60 }}
                          >
                            <img src={url} className="w-full h-full object-cover" alt={`AI生成结果 ${idx + 1}`} />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Input Card */}
                <div data-no-drag className="w-[600px] mt-3">
                  <div className="bg-white rounded-[16px] shadow-[0_2px_12px_rgba(0,0,0,0.06)] p-5">
                    <textarea
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      placeholder="在这里输入文案信息"
                      className="w-full h-[110px] resize-none text-gray-800 text-[16px] leading-relaxed bg-transparent border-none outline-none placeholder:text-gray-400"
                      maxLength={50}
                    />
                    <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100">
                      <div className="relative">
                        <button
                          onClick={() => { setTitleOpen(!titleOpen); setLogoOpen(false); }}
                          className="flex items-center gap-1 h-[32px] px-3.5 bg-white hover:bg-gray-50 border border-gray-200 rounded-[8px] text-[13px] text-gray-700 transition"
                        >
                          <Type className="w-3.5 h-3.5" />
                          标题预设
                          <ChevronDown className="w-3 h-3 text-gray-400" />
                        </button>
                        {titleOpen && (
                          <div className="absolute bottom-full left-0 mb-1.5 w-44 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-30">
                            {PRESETS.map((p) => (
                              <button
                                key={p}
                                onClick={() => { setText(p); setTitleOpen(false); }}
                                className="w-full text-left px-3 py-1.5 text-[12px] text-gray-700 hover:bg-gray-50"
                              >
                                {p}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="relative">
                        <button
                          onClick={() => { setLogoOpen(!logoOpen); setTitleOpen(false); }}
                          className="flex items-center gap-1 h-[32px] px-3.5 bg-white hover:bg-gray-50 border border-gray-200 rounded-[8px] text-[13px] text-gray-700 transition"
                        >
                          <ImageIcon className="w-3.5 h-3.5" />
                          logo样式
                          <ChevronDown className="w-3 h-3 text-gray-400" />
                        </button>
                        {logoOpen && (
                          <div className="absolute bottom-full left-0 mb-1.5 w-[200px] bg-white rounded-lg shadow-lg border border-gray-200 p-2 z-30">
                            <div className="grid grid-cols-2 gap-2">
                              {LOGOS.map((l, i) => (
                                <button
                                  key={l.id}
                                  onClick={() => { setLogoIdx(i); setLogoOpen(false); }}
                                  className={`relative rounded-[6px] overflow-hidden border-2 transition ${
                                    logoIdx === i ? "border-blue-500" : "border-transparent hover:border-gray-300"
                                  }`}
                                >
                                  <img src={l.thumb} className="w-full h-12 object-contain bg-gray-50" alt={l.name} />
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>

        {/* RIGHT PREVIEW PANEL */}
        <aside className="w-[330px] bg-white flex flex-col shrink-0 min-h-0 border-l border-gray-100">
          {/* Header */}
          <div className="px-4 pt-3 pb-2.5 flex items-center gap-1.5">
            <Video className="w-4 h-4 text-gray-900" />
            <h2 className="text-[14px] font-semibold text-gray-900">直播间效果预览</h2>
          </div>

          {/* Preview Area */}
          <div className="overflow-y-auto px-3 pb-2 min-h-0">
            <div
              className="relative w-full rounded-[6px] overflow-hidden bg-[#1a1a1a] shadow-md"
              style={{ aspectRatio: `${PREVIEW_W} / ${PREVIEW_H}` }}
            >
              <canvas
                ref={pvRef}
                width={PREVIEW_W}
                height={PREVIEW_H}
                className="w-full h-full block"
              />
            </div>
          </div>

          {/* Download Section */}
          <div className="px-4 pt-3 pb-3 space-y-3 shrink-0">
            <label className="flex items-center gap-2 cursor-pointer justify-center py-0.5">
              <span
                onClick={() => setDlChk(!dlChk)}
                className={`w-[18px] h-[18px] rounded-[4px] flex items-center justify-center shrink-0 transition ${
                  dlChk ? "bg-green-500" : "bg-white border border-gray-300"
                }`}
              >
                {dlChk && <Check className="w-[14px] h-[14px] text-white" strokeWidth={3} />}
              </span>
              <input
                type="checkbox"
                checked={dlChk}
                onChange={(e) => setDlChk(e.target.checked)}
                className="sr-only"
              />
              <span className="text-[12px] text-gray-500">勾选连同效果图一并下载</span>
            </label>

            <button
              onClick={doDl}
              disabled={dling}
              className="w-full h-[48px] bg-[#1a1a1a] hover:bg-black text-white rounded-[12px] font-semibold text-[15px] flex items-center justify-center gap-2 disabled:opacity-60 transition"
            >
              <Download className="w-[18px] h-[18px]" strokeWidth={2} />
              {dling ? "下载中..." : "一键下载"}
            </button>
          </div>
        </aside>
      </div>

      {/* Settings Slide-out Panel (covers right preview) */}
      <div
        className={`absolute top-0 right-0 h-full z-40 transition-transform duration-300 ${
          settingOpen ? "translate-x-0" : "translate-x-full"
        }`}
        style={{ width: "330px" }}
      >
        <div className="h-full bg-white border-l border-gray-200 shadow-lg flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <h3 className="text-[14px] font-semibold text-gray-900">设置</h3>
            <button
              onClick={() => setSettingOpen(false)}
              className="w-7 h-7 rounded-lg hover:bg-gray-100 flex items-center justify-center text-gray-500 text-lg"
            >
              ✕
            </button>
          </div>

          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {/* 文本设置 */}
            <div className="space-y-3 p-3 rounded-[10px] bg-gray-50 border border-gray-100">
              <h4 className="text-[13px] font-semibold text-gray-800">文本设置</h4>

              {/* 字体 */}
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-gray-500">字体</label>
                <select
                  value={font}
                  onChange={(e) => setFont(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-gray-200 rounded-[6px] text-[12px] bg-white"
                >
                  {FONTS.map((f) => (
                    <option key={f.value} value={f.value}>{f.name}</option>
                  ))}
                </select>
              </div>

              {/* 字号 */}
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-gray-500">字号</label>
                <input
                  type="number"
                  value={fsize}
                  onChange={(e) => setFsize(Number(e.target.value))}
                  min={12}
                  max={200}
                  className="w-full px-2.5 py-1.5 border border-gray-200 rounded-[6px] text-[12px] bg-white"
                />
              </div>

              {/* 文字颜色 */}
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-gray-500">文字颜色</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={fcolor}
                    onChange={(e) => setFcolor(e.target.value)}
                    className="w-8 h-8 border border-gray-200 rounded-[6px] cursor-pointer bg-white"
                  />
                  <span className="text-[11px] text-gray-500 font-mono">{fcolor}</span>
                </div>
              </div>

              {/* 渐变颜色 */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-medium text-gray-500">渐变颜色</label>
                  <button
                    onClick={() => setGradient(!gradient)}
                    className={`px-3 py-1 rounded-[5px] text-[11px] font-medium transition ${
                      gradient ? "bg-gray-900 text-white" : "bg-white text-gray-600 border border-gray-200"
                    }`}
                  >
                    {gradient ? "开启" : "关闭"}
                  </button>
                </div>
                {gradient && (
                  <>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={gradColor1}
                        onChange={(e) => setGradColor1(e.target.value)}
                        className="w-8 h-8 border border-gray-200 rounded-[6px] cursor-pointer bg-white"
                      />
                      <span className="text-[10px] text-gray-400">→</span>
                      <input
                        type="color"
                        value={gradColor2}
                        onChange={(e) => setGradColor2(e.target.value)}
                        className="w-8 h-8 border border-gray-200 rounded-[6px] cursor-pointer bg-white"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="text-[11px] text-gray-400 w-12">方向</label>
                      <input
                        type="range"
                        min={0}
                        max={360}
                        value={gradAngle}
                        onChange={(e) => setGradAngle(Number(e.target.value))}
                        className="flex-1"
                      />
                      <span className="text-[11px] text-gray-500 w-8 text-right">{gradAngle}°</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="text-[11px] text-gray-400 w-12">起始</label>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={gradStart}
                        onChange={(e) => setGradStart(Number(e.target.value))}
                        className="flex-1"
                      />
                      <span className="text-[11px] text-gray-500 w-8 text-right">{gradStart}%</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="text-[11px] text-gray-400 w-12">结束</label>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={gradEnd}
                        onChange={(e) => setGradEnd(Number(e.target.value))}
                        className="flex-1"
                      />
                      <span className="text-[11px] text-gray-500 w-8 text-right">{gradEnd}%</span>
                    </div>
                  </>
                )}
              </div>

              {/* 描边效果 */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-medium text-gray-500">描边效果</label>
                  <button
                    onClick={() => setStroke(!stroke)}
                    className={`px-3 py-1 rounded-[5px] text-[11px] font-medium transition ${
                      stroke ? "bg-gray-900 text-white" : "bg-white text-gray-600 border border-gray-200"
                    }`}
                  >
                    {stroke ? "开启" : "关闭"}
                  </button>
                </div>
                {stroke && (
                  <>
                    <div className="flex items-center gap-2">
                      <label className="text-[11px] text-gray-400 w-12">颜色</label>
                      <input
                        type="color"
                        value={strokeColor}
                        onChange={(e) => setStrokeColor(e.target.value)}
                        className="w-8 h-8 border border-gray-200 rounded-[6px] cursor-pointer bg-white"
                      />
                      <span className="text-[11px] text-gray-500 font-mono">{strokeColor}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="text-[11px] text-gray-400 w-12">粗细</label>
                      <input
                        type="range"
                        min={1}
                        max={20}
                        value={strokeWidth}
                        onChange={(e) => setStrokeWidth(Number(e.target.value))}
                        className="flex-1"
                      />
                      <span className="text-[11px] text-gray-500 w-6 text-right">{strokeWidth}</span>
                    </div>
                  </>
                )}
              </div>

              {/* 内阴影 */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-medium text-gray-500">内阴影</label>
                  <button
                    onClick={() => setInnerShadow(!innerShadow)}
                    className={`px-3 py-1 rounded-[5px] text-[11px] font-medium transition ${
                      innerShadow ? "bg-gray-900 text-white" : "bg-white text-gray-600 border border-gray-200"
                    }`}
                  >
                    {innerShadow ? "开启" : "关闭"}
                  </button>
                </div>
                {innerShadow && (
                  <>
                    <div className="flex items-center gap-2">
                      <label className="text-[11px] text-gray-400 w-12">颜色</label>
                      <input
                        type="color"
                        value={innerShadowColor}
                        onChange={(e) => setInnerShadowColor(e.target.value)}
                        className="w-8 h-8 border border-gray-200 rounded-[6px] cursor-pointer bg-white"
                      />
                      <span className="text-[11px] text-gray-500 font-mono">{innerShadowColor}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="text-[11px] text-gray-400 w-12">模糊</label>
                      <input
                        type="range"
                        min={0}
                        max={20}
                        value={innerShadowBlur}
                        onChange={(e) => setInnerShadowBlur(Number(e.target.value))}
                        className="flex-1"
                      />
                      <span className="text-[11px] text-gray-500 w-6 text-right">{innerShadowBlur}</span>
                    </div>
                  </>
                )}
              </div>

              {/* 投影 */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-medium text-gray-500">投影</label>
                  <button
                    onClick={() => setProjection(!projection)}
                    className={`px-3 py-1 rounded-[5px] text-[11px] font-medium transition ${
                      projection ? "bg-gray-900 text-white" : "bg-white text-gray-600 border border-gray-200"
                    }`}
                  >
                    {projection ? "开启" : "关闭"}
                  </button>
                </div>
                {projection && (
                  <>
                    <div className="flex items-center gap-2">
                      <label className="text-[11px] text-gray-400 w-12">颜色</label>
                      <input
                        type="color"
                        value={projColor}
                        onChange={(e) => setProjColor(e.target.value)}
                        className="w-8 h-8 border border-gray-200 rounded-[6px] cursor-pointer bg-white"
                      />
                      <span className="text-[11px] text-gray-500 font-mono">{projColor}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="text-[11px] text-gray-400 w-12">模糊</label>
                      <input
                        type="range"
                        min={0}
                        max={30}
                        value={projBlur}
                        onChange={(e) => setProjBlur(Number(e.target.value))}
                        className="flex-1"
                      />
                      <span className="text-[11px] text-gray-500 w-6 text-right">{projBlur}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="text-[11px] text-gray-400 w-12">X偏移</label>
                      <input
                        type="range"
                        min={-20}
                        max={20}
                        value={projOffsetX}
                        onChange={(e) => setProjOffsetX(Number(e.target.value))}
                        className="flex-1"
                      />
                      <span className="text-[11px] text-gray-500 w-6 text-right">{projOffsetX}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="text-[11px] text-gray-400 w-12">Y偏移</label>
                      <input
                        type="range"
                        min={-20}
                        max={20}
                        value={projOffsetY}
                        onChange={(e) => setProjOffsetY(Number(e.target.value))}
                        className="flex-1"
                      />
                      <span className="text-[11px] text-gray-500 w-6 text-right">{projOffsetY}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="text-[11px] text-gray-400 w-12">透明度</label>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={projAlpha}
                        onChange={(e) => setProjAlpha(Number(e.target.value))}
                        className="flex-1"
                      />
                      <span className="text-[11px] text-gray-500 w-6 text-right">{projAlpha}%</span>
                    </div>
                  </>
                )}
              </div>

              {/* 位置 */}
              <div className="space-y-1.5 pt-1 border-t border-gray-200">
                <label className="text-[11px] font-semibold text-gray-600">文字位置</label>
                <div className="flex items-center gap-2">
                  <label className="text-[11px] text-gray-400 w-8">X</label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={textX}
                    onChange={(e) => setTextX(Number(e.target.value))}
                    className="flex-1"
                  />
                  <span className="text-[11px] text-gray-500 w-8 text-right">{textX}%</span>
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-[11px] text-gray-400 w-8">Y</label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={textY}
                    onChange={(e) => setTextY(Number(e.target.value))}
                    className="flex-1"
                  />
                  <span className="text-[11px] text-gray-500 w-8 text-right">{textY}%</span>
                </div>
              </div>
            </div>

            {/* API 密钥配置 */}
            <div className="space-y-2 p-3 rounded-[10px] bg-gray-50 border border-gray-100">
              <h4 className="text-[13px] font-semibold text-gray-800">API 密钥配置</h4>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-gray-500">接口地址</label>
                <input
                  type="text"
                  defaultValue="https://oneapi-comate.baidu-int.com/"
                  className="w-full px-2.5 py-1.5 border border-gray-200 rounded-[6px] text-[12px] bg-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-gray-500">API 密钥</label>
                <input
                  type="password"
                  placeholder="请输入API密钥"
                  className="w-full px-2.5 py-1.5 border border-gray-200 rounded-[6px] text-[12px] bg-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-gray-500">模型</label>
                <select className="w-full px-2.5 py-1.5 border border-gray-200 rounded-[6px] text-[12px] bg-white">
                  <option>gpt-4o</option>
                  <option>gpt-4o-mini</option>
                  <option>gpt-image-2</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// === Sub Components ===

function Fbtn({
  label, opts, val, onChange,
}: {
  label: string; opts: string[]; val: string; onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-2.5 py-[7px] bg-white hover:bg-gray-50 border border-gray-200 rounded-[6px] text-[12px] text-gray-600 transition"
      >
        <span className="truncate">{val === "全部" || val === "全部品类" ? label : val}</span>
        <ChevronDown className="w-3 h-3 text-gray-400 shrink-0 ml-1" />
      </button>
      {open && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-md shadow-lg border border-gray-200 py-0.5 z-20 max-h-[360px] overflow-y-auto">
          {opts.map((o) => (
            <button
              key={o}
              onClick={() => { onChange(o); setOpen(false); }}
              className={`w-full text-left px-2.5 py-1.5 text-[12px] ${
                val === o ? "bg-gray-100 text-gray-900 font-medium" : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              {o}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function TplSel({ val, onChange }: { val: string; onChange: (v: string) => void }) {
  return (
    <div className="w-[160px] relative">
      <select
        value={val}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none bg-white hover:bg-gray-50 border border-gray-200 rounded-[8px] px-3 py-2 pr-8 text-[13px] text-gray-700 transition cursor-pointer outline-none focus:outline-none"
      >
        {TEMPLATES.map((t) => (
          <option key={t.id} value={t.id}>⛶ {t.name}</option>
        ))}
      </select>
      <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
    </div>
  );
}
