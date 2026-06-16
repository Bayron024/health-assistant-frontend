import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

export default defineConfig({
    plugins: [vue()],
    resolve: {
        alias: {
            '@': path.resolve(__dirname, 'src')
        }
    },
    server: {
        watch: {
            ignored: ['**/.vs/**']  // 忽略 Visual Studio 的临时文件夹
        },
        port: 5173
    }
})