<script setup>
import NavBar from './components/NavBar.vue'
import FooterBar from './components/FooterBar.vue' // 1. 引入组件
</script>

<template>
  <div class="app-container">
    <NavBar />

    <router-view />

    <FooterBar />
  </div>
</template>

<style>
/* 全局样式保持之前的不变 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body {
  width: 100%;
  height: 100%;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  overflow-x: hidden;
  background-color: #f9f9f9;
}

#app {
  width: 100%;
  min-height: 100vh;
  margin: 0;
  padding: 0;
  max-width: none;
  text-align: left;
}

.app-container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}
</style>