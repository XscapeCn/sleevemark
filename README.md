# SleeveMark 0.3.0

[官网](https://sleevemark.xscape918.chatgpt.site/) · [Chrome 测试版下载](https://sleevemark.xscape918.chatgpt.site/SleeveMark-0.3.0.zip) · [隐私说明](https://sleevemark.xscape918.chatgpt.site/privacy.html)

在 Spotify 网页版显示 RYM 历史均分，点击评分直接打开专辑页面。测试版内置《Fever》和《The Mix》两个示例。其他专辑请在 RYM 专辑详情页点击扩展，确认后保存。扩展不会在后台打开 RYM 或上传个人记录。

下载测试版并解压。在 Chrome 地址栏输入 `chrome://extensions`，开启开发者模式，选择「加载已解压的扩展程序」，选择包含 manifest.json 的目录，然后刷新 Spotify 网页版。


Desktop Chrome extension for viewing locally saved RYM community averages on Spotify Web. Two dated or date-labelled examples are included. No bulk catalog, automatic RYM fetches, tracking, or external code.

Download and unpack the beta ZIP, then load the extracted folder via chrome://extensions in developer mode. Refresh Spotify Web. To add a rating, open an RYM release manually, use the extension toolbar popup to read the page, verify the fields and save. Match the artist and album spelling used on Spotify. Local data stays in the browser until cleared. Public samples can update via the static ratings.json file on the project site.

This GitHub edition keeps the source files together in the repository root. Run `python3 build.py` to generate a clean package with only the runtime files under `dist/`. The site download includes the original folder layout with icons under `extension/icons/`. Update the hostname in the manifest and sync.js together if the source of public samples changes.

Independent project. Not affiliated with Spotify or Rate Your Music. Source is provided for inspection. No rights to any third-party catalogs or trademarks are granted.
