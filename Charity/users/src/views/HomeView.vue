<template>
  <div class="home">
    
    <section class="fullscreen-section hero-section">
      <div class="hero-content">
        <h1 class="hero-title">校园爱心捐赠平台</h1>
        <p class="hero-desc">连接善意，温暖同行</p>
        <div class="scroll-hint">↓ 向下滑动查看详情</div>
      </div>
    </section>

    <section class="fullscreen-section content-section white-bg">
      <div class="half-layout">
        <div class="left-part">
          <span class="big-number">01</span>
          <h2 class="section-title">从身边开始</h2>
        </div>
        <div class="right-part">
          <p class="section-text">
            在同一所校园里，我们一起学习、生活，也难免有人遇到困难。一点点帮助，也许对你来说微不足道，却可能成为别人坚持下去的勇气。<br><br>
            <strong>爱心，往往就藏在这些平凡的选择里。</strong>
          </p>
        </div>
      </div>
    </section>

    <section class="fullscreen-section content-section pink-bg">
      <div class="half-layout">
        <div class="left-part">
          <span class="big-number">02</span>
          <h2 class="section-title">把信任交给规则</h2>
        </div>
        <div class="right-part">
          <p class="section-text">
            我们希望，每一份捐赠都被认真对待、被真实使用。在这里，你可以清楚看到每一次帮助的去向，不必猜测，也不必怀疑。<br><br>
            <strong>当善意被公开记录，信任便自然产生。</strong>
          </p>
        </div>
      </div>
    </section>

    <section class="fullscreen-section content-section white-bg">
      <div class="half-layout">
        <div class="left-part">
          <span class="big-number">03</span>
          <h2 class="section-title">让温暖持续流动</h2>
        </div>
        <div class="right-part">
          <p class="section-text">
            这个平台不是为了让谁被看见，而是让爱心本身被留下。当付出变得透明，当帮助能够被追溯，善意就会不断被传递。<br><br>
            <strong>也许正是你的一次参与，让校园多了一份温暖。</strong>
          </p>
        </div>
      </div>
    </section>

  </div>
</template>

<style scoped>
/* 基础设置 */
.home {
  width: 100%;
}

/* 通用全屏板块设置 */
.fullscreen-section {
  width: 100%;
  height: 100vh; /* 强制占满整个屏幕高度 */
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  padding: 0 5%; /* 左右留一点边距，防止贴边 */
}

/* 背景色区分 */
.white-bg {
  background-color: #FFFFFF;
}
.pink-bg {
  background-color: #FFF0F5; /* 淡淡的粉色背景 */
}

/* --- 第一屏 Hero 样式 --- */
.hero-section {
  background: linear-gradient(135deg, #FF9A9E 0%, #FECFEF 100%); /* 更强烈的渐变吸引眼球 */
  color: white;
  text-align: center;
  flex-direction: column;
}

.hero-title {
  font-size: 60px;
  font-weight: bold;
  letter-spacing: 4px;
  margin-bottom: 20px;
  text-shadow: 0 4px 10px rgba(0,0,0,0.1);
}

.hero-desc {
  font-size: 24px;
  opacity: 0.9;
}

.scroll-hint {
  position: absolute;
  bottom: 40px;
  font-size: 16px;
  animation: bounce 2s infinite;
  opacity: 0.8;
}

/* --- 左右 50% 布局样式 --- */
.half-layout {
  display: flex;
  width: 100%;
  max-width: 1400px; /* 限制最大宽度，防止在大屏幕上太散 */
  height: 100%;
  align-items: center; /* 垂直居中 */
}

.left-part {
  width: 50%;
  padding-right: 60px;
  border-right: 2px solid rgba(0,0,0,0.05); /*哪怕中间加一条淡淡的分割线 */
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-end; /* 让标题靠右对齐，靠近中线 */
  text-align: right;
}

.right-part {
  width: 50%;
  padding-left: 60px;
  display: flex;
  align-items: center;
}

/* --- 字体变大 --- */
.big-number {
  font-size: 80px;
  font-weight: 900;
  color: #FF6B81;
  opacity: 0.2; /* 半透明的大数字背景 */
  line-height: 1;
  margin-bottom: -20px; /* 让数字和标题叠一点 */
  margin-right: -10px;
}

.section-title {
  font-size: 48px; /* 标题加大 */
  font-weight: 800;
  color: #333;
  position: relative;
  z-index: 1;
}

.section-text {
  font-size: 22px; /* 正文加大 */
  line-height: 1.8;
  color: #555;
  text-align: justify; /* 两端对齐 */
  max-width: 600px; /* 限制阅读宽度，防止太长 */
}

strong {
  color: #FF6B81; /* 重点文字标粉 */
  font-weight: 600;
}

/* 简单的跳动动画 */
@keyframes bounce {
  0%, 20%, 50%, 80%, 100% {transform: translateY(0);}
  40% {transform: translateY(-10px);}
  60% {transform: translateY(-5px);}
}
</style>