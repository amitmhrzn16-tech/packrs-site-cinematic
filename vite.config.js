import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [
        laravel({
            input: ['resources/js/main.jsx', 'resources/js/site.js', 'resources/css/site.css'],
            refresh: true,
        }),
        react(),
    ],
    build: {
        target: 'es2020',
    },
    server: {
        headers: {
            'Cache-Control': 'public, max-age=31536000, immutable',
        },
    },
});
