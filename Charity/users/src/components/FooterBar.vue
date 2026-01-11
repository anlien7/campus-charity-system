<template>
  <footer class="site-footer">
    <div class="footer-container">
      
      <div class="footer-left">
        <div class="footer-logo">
          <svg class="logo-icon" viewBox="0 0 24 24" fill="currentColor">
             <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
          </svg>
          <span class="logo-text">校园爱心捐赠</span>
        </div>
        <p class="footer-slogan">
          每一份帮助，都是校园里的一束光。<br>
          让爱心流转，让温暖常在。
        </p>
        <p class="copyright">
          &copy; 2025 Campus Charity. All Rights Reserved.<br>
          毕业设计作品 | 基于区块链的校园捐赠平台
        </p>
      </div>

      <div class="footer-links">
        
        <div class="link-group">
          <h4>关于平台</h4>
          <ul>
            <li><a href="#">平台简介</a></li>
            <li><a href="#">项目背景</a></li>
            <li><a href="#">开发团队</a></li>
          </ul>
        </div>

        <div class="link-group">
          <h4>帮助中心</h4>
          <ul>
            <li><a href="#">新手指南</a></li>
            <li><a href="#">常见问题</a></li>
            <li><a href="#">隐私政策</a></li>
            <li><a href="#">服务协议</a></li>
          </ul>
        </div>

        <div class="link-group">
          <h4>联系我们</h4>
          <ul>
            <li><a href="#">校园合作</a></li>
            <li><a href="#">意见反馈</a></li>
            <li><a href="#">加入我们</a></li>
          </ul>
        </div>

      </div>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  width: 100%;
  background-color: #1F2329; /* 模仿图片中的深色背景，很有质感 */
  color: #999; /* 默认文字颜色为浅灰，不刺眼 */
  padding: 60px 0 40px;
  font-size: 14px;
}

.footer-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 40px;
  display: flex;
  justify-content: space-between; /* 左右分开 */
  flex-wrap: wrap; /* 移动端自动换行 */
  gap: 40px;
}

/* --- 左侧区域样式 --- */
.footer-left {
  max-width: 350px;
}

.footer-logo {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 20px;
  color: #fff; /* Logo 文字白色 */
}

.logo-icon {
  width: 28px;
  height: 28px;
  color: #FF6B81; /* 爱心保持粉色 */
}

.logo-text {
  font-size: 20px;
  font-weight: bold;
}

.footer-slogan {
  line-height: 1.8;
  margin-bottom: 30px;
  color: #ccc;
}

.copyright {
  font-size: 12px;
  color: #666;
  line-height: 1.6;
}

/* --- 右侧链接区域样式 --- */
.footer-links {
  display: flex;
  gap: 80px; /* 列之间的间距 */
}

.link-group h4 {
  color: #fff; /* 标题白色 */
  font-size: 16px;
  margin-bottom: 20px;
  font-weight: 500;
}

.link-group ul {
  list-style: none;
  padding: 0;
}

.link-group li {
  margin-bottom: 12px;
}

.link-group a {
  color: #999;
  text-decoration: none;
  transition: all 0.3s;
  display: inline-block; /* 让transform生效 */
}

/* 鼠标悬停效果：变成粉色并轻微右移 */
.link-group a:hover {
  color: #FF6B81;
  transform: translateX(5px); 
}
</style>