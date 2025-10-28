<template>
    <div class="">
        <!-- 通过本地代理服务器访问，避免 X-Frame-Options 限制 -->
        <iframe
            src="http://localhost:3000/chat/flow/9edc7942306f4c8398e34100d7c6cfd4"
            style="width: 100%; height: 100%; min-height: 700px"
            frameborder="0"
            allow="fullscreen;clipboard-write">
        </iframe>
    </div>
</template>

<script>
export default {
    name: "App",
    data() {
        return {}
    },
    components: {},
    methods: {}
}
</script>

<style>
/* 添加一些基本样式确保 iframe 正确显示 */
html, body, #app {
    height: 100%;
    margin: 0;
    padding: 0;
}

#app > div {
    height: 100%;
}
</style>