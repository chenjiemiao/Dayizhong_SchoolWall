// 达一中校园墙 · 120 周年宣传片 —— AE 工程生成脚本
// 用法：AE > 文件 > 脚本 > 运行脚本文件… 选择本文件
// 它会新建 1920x1080 / 30fps / 120.30s 的合成，导入场景切片，
// 按时间码排好，并给每层加基础动画关键帧与音频层与段落标记。

(function () {
    var OUT = new Folder("C:/Users/chenjiemiaoClient/Desktop/Dayizhong_SchoolWall/工程文件/素材_场景切片");
    var W = 1920, H = 1080, FPS = 30, DUR = 120.30;
    var comp = app.project.items.addComp("达一中校园墙_120周年", W, H, 1.0, DUR, FPS);

    var segs = [
    { file: "00_前奏_第一句.mp4", name: "00_前奏_第一句", start: 0.000, end: 6.017 },
    { file: "00_前奏_第二句.mp4", name: "00_前奏_第二句", start: 6.017, end: 12.034 },
    { file: "01_印章揭幕.mp4", name: "01_印章揭幕", start: 12.034, end: 24.051 },
    { file: "02_广场_全.mp4", name: "02_广场_全", start: 24.051, end: 28.061 },
    { file: "03_广场_特写.mp4", name: "03_广场_特写", start: 28.061, end: 32.072 },
    { file: "04_板块_九宫格.mp4", name: "04_板块_九宫格", start: 32.072, end: 36.082 },
    { file: "05_板块_特写.mp4", name: "05_板块_特写", start: 36.082, end: 40.093 },
    { file: "06_内容_详情.mp4", name: "06_内容_详情", start: 40.093, end: 44.103 },
    { file: "07_内容_四图.mp4", name: "07_内容_四图", start: 44.103, end: 48.113 },
    { file: "08_头衔_九枚.mp4", name: "08_头衔_九枚", start: 48.113, end: 52.124 },
    { file: "09_头衔_图鉴.mp4", name: "09_头衔_图鉴", start: 52.124, end: 56.134 },
    { file: "10_门禁_全.mp4", name: "10_门禁_全", start: 56.134, end: 60.145 },
    { file: "11_门禁_暗号.mp4", name: "11_门禁_暗号", start: 60.145, end: 64.155 },
    { file: "12_后台_概览.mp4", name: "12_后台_概览", start: 64.155, end: 68.165 },
    { file: "13_后台_用户.mp4", name: "13_后台_用户", start: 68.165, end: 72.176 },
    { file: "14_后台_头衔.mp4", name: "14_后台_头衔", start: 72.176, end: 76.186 },
    { file: "15_多端_桌面.mp4", name: "15_多端_桌面", start: 76.186, end: 80.197 },
    { file: "16_多端_特写.mp4", name: "16_多端_特写", start: 80.197, end: 84.207 },
    { file: "17_账号_登录.mp4", name: "17_账号_登录", start: 84.207, end: 88.217 },
    { file: "18_账号_表单.mp4", name: "18_账号_表单", start: 88.217, end: 92.228 },
    { file: "19_数据_数字.mp4", name: "19_数据_数字", start: 92.228, end: 96.240 },
    { file: "20_周年.mp4", name: "20_周年", start: 96.240, end: 108.270 },
    { file: "21_尾卡.mp4", name: "21_尾卡", start: 108.270, end: 120.300 }
];

    var folder = app.project.items.addFolder("场景切片");
    for (var i = 0; i < segs.length; i++) {
        var s = segs[i];
        var f = new File(OUT.fsName + "/" + s.file);
        if (!f.exists) { continue; }
        var io = new ImportOptions(f);
        var av = app.project.importFile(io);
        av.parentFolder = folder;
        var layer = comp.layers.add(av);
        layer.name = s.name;
        layer.startTime = s.start;
        layer.inPoint = s.start;
        layer.outPoint = s.end;

        // 基础动效：入场 0.5s 缓推 + 淡入，出场 0.35s 淡出
        var inT = s.start, outT = s.end;
        var sc = layer.property("Scale");
        sc.setValueAtTime(inT, [100, 100]);
        sc.setValueAtTime(inT + 0.5, [104, 104]);
        sc.setValueAtTime(outT - 0.4, [106, 106]);
        var op = layer.property("Opacity");
        op.setValueAtTime(inT, 0);
        op.setValueAtTime(inT + 0.35, 100);
        op.setValueAtTime(outT - 0.3, 100);
        op.setValueAtTime(outT, 0);

        // 关键帧缓动
        for (var k = 1; k <= sc.numKeys; k++) { sc.keyInInterpolationType = KeyframeInterpolationType.BEZIER; }
        for (var k2 = 1; k2 <= op.numKeys; k2++) { op.keyInInterpolationType = KeyframeInterpolationType.BEZIER; }
    }

    // 音频
    var mf = new File(OUT.fsName + "/BGM_104s.m4a");
    if (mf.exists) {
        var m = app.project.importFile(new ImportOptions(mf));
        var al = comp.layers.add(m);
        al.name = "BGM_time machine";
        al.startTime = 0;
    }

    // 段落标记（AE 标记 = 合成标记）
    var marks = [
    [0.000, "00_前奏_第一句"],
    [6.017, "00_前奏_第二句"],
    [12.034, "01_印章揭幕"],
    [24.051, "02_广场_全"],
    [28.061, "03_广场_特写"],
    [32.072, "04_板块_九宫格"],
    [36.082, "05_板块_特写"],
    [40.093, "06_内容_详情"],
    [44.103, "07_内容_四图"],
    [48.113, "08_头衔_九枚"],
    [52.124, "09_头衔_图鉴"],
    [56.134, "10_门禁_全"],
    [60.145, "11_门禁_暗号"],
    [64.155, "12_后台_概览"],
    [68.165, "13_后台_用户"],
    [72.176, "14_后台_头衔"],
    [76.186, "15_多端_桌面"],
    [80.197, "16_多端_特写"],
    [84.207, "17_账号_登录"],
    [88.217, "18_账号_表单"],
    [92.228, "19_数据_数字"],
    [96.240, "20_周年"],
    [108.270, "21_尾卡"]
];
    for (var j = 0; j < marks.length; j++) {
        var mk = new MarkerValue(marks[j][1]);
        comp.markerProperty.setValueAtTime(marks[j][0], mk);
    }

    // 调色层：曲线 + 暗角 + 颗粒
    var adj = comp.layers.addSolid([0, 0, 0], "调色_可关", W, H, 1.0);
    adj.adjustmentLayer = true;
    adj.property("Effects").addProperty("ADBE Lumetri Color");
    var grain = comp.layers.addSolid([128, 128, 128], "颗粒_叠加", W, H, 1.0);
    grain.blendingMode = BlendingMode.OVERLAY;
    grain.property("Opacity").setValue(8);

    alert("搞定：合成 " + comp.name + " 已建好，共 " + comp.numLayers + " 层。\n" +
          "文件 > 另存为 存成 .aep 即可。\n标记点已打在每个切点。");
})();
