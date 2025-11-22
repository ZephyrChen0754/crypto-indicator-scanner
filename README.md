# 匿名投票社交应用

一款支持iOS和Android的匿名投票社交手机应用，包含AI辅助功能。

## 功能特性

- ✅ 发起投票并提出问题
- ✅ 卡片式主页设计，支持左右滑动
- ✅ 最多4个选项的投票
- ✅ AI问题和选项优化功能
- ✅ 匿名化机制，保护用户隐私
- ✅ 投票结果实时显示百分比和票数
- ✅ 支持添加图片
- ✅ 响应式界面设计

## 部署说明

### 方法一：使用Expo Go（推荐，无需安装任何开发工具）

1. 在您的手机上下载安装"Expo Go"应用
   - iOS: 从App Store搜索"Expo Go"
   - Android: 从Google Play搜索"Expo Go"

2. 使用此代码创建一个Expo项目，然后使用Expo的在线服务构建应用

### 方法二：本地运行（需要安装开发环境）

1. **安装必要软件**
   - 安装Node.js (推荐LTS版本): https://nodejs.org
   - 安装Expo CLI: `npm install -g @expo/cli`

2. **安装项目依赖**
   ```bash
   npm install
   ```

3. **启动应用**
   ```bash
   npx expo start
   ```

4. **在手机上查看应用**
   - 启动后会生成一个二维码
   - 使用手机上的"Expo Go"应用扫描此二维码
   - 应用将直接在手机上运行

### 方法三：构建原生应用

1. **注册Expo账户**
   - 访问 https://expo.dev
   - 创建一个免费账户

2. **登录并构建应用**
   ```bash
   npx expo login
   npx expo run:android  # 构建Android应用
   npx expo run:ios      # 构建iOS应用 (需要Apple开发者账号)
   ```

3. **获取安装包**
   - 构建完成后，Expo会提供APK文件（Android）或IPA文件（iOS）
   - 下载安装包并在手机上安装

## 使用说明

### 主页功能
- 浏览其他用户创建的投票
- 点击选项进行投票
- 查看实时投票结果（百分比和票数）

### 创建投票
- 点击主页右上角的"+"按钮
- 输入问题（最多160字）
- 添加2-4个选项（每项最多25字）
- 可选择添加图片
- 使用AI助手优化问题和选项

### AI助手功能
- 问题优化：帮助完善问题表述
- 选项生成：根据问题生成合适的选项
- 一键应用AI建议到投票内容

## 技术架构

- **前端框架**: React Native + Expo
- **状态管理**: React Hooks
- **图片选择**: Expo Image Picker
- **AI服务**: DeepSeek API（示例中使用模拟实现）
- **样式**: React Native StyleSheet

## 隐私保护

- 所有投票完全匿名
- 不收集用户身份信息
- 投票行为与用户身份完全隔离

## 适配平台

- iOS 13+ 
- Android 7+
- 支持横竖屏切换

## 开源许可

本项目仅供学习和参考使用。

---

如需帮助，请参考Expo官方文档: https://docs.expo.dev
