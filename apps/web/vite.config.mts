import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { tanstackRouter } from '@tanstack/router-plugin/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(({ mode }) => {
	const rootEnv = loadEnv(mode, '../../', '');
	Object.assign(process.env, rootEnv);

	return {
		envDir: '../../',
		server: {
			host: '0.0.0.0',
			port: Number(process.env.WEB_PORT) || 3000,
			proxy: {
				'/api': {
					target: process.env.API_URL!,
					changeOrigin: true,
				},
			},
		},
		plugins: [
			tanstackRouter({
				target: 'react',
				autoCodeSplitting: true,
			}),
			react(),
			VitePWA({
				registerType: 'autoUpdate',
				includeAssets: ['favicon.svg', 'favicon.ico', 'apple-touch-icon.png'],
				manifest: {
					name: 'Inboxt',
					short_name: 'Inboxt',
					description: 'Your inbox for the internet',
					start_url: '/',
					scope: '/',
					theme_color: '#f7f6f1',
					background_color: '#f7f6f1',
					display: 'standalone',
					icons: [
						{
							src: '/web-app-manifest-192x192.png',
							sizes: '192x192',
							type: 'image/png',
							purpose: 'any',
						},
						{
							src: '/web-app-manifest-192x192.png',
							sizes: '192x192',
							type: 'image/png',
							purpose: 'maskable',
						},
						{
							src: '/web-app-manifest-512x512.png',
							sizes: '512x512',
							type: 'image/png',
							purpose: 'any',
						},
						{
							src: '/web-app-manifest-512x512.png',
							sizes: '512x512',
							type: 'image/png',
							purpose: 'maskable',
						},
					],
					share_target: {
						action: '/share-target',
						method: 'GET',
						enctype: 'application/x-www-form-urlencoded',
						params: {
							title: 'title',
							text: 'text',
							url: 'url',
						},
					},
				},
				devOptions: {
					enabled: mode === 'development',
				},
				workbox: {
					// The Latin subsets of the app font, so it also works offline.
					globPatterns: [
						'**/*.{js,wasm,css,html}',
						'**/inter-latin*-wght-normal-*.woff2',
					],
					navigateFallbackDenylist: [/^\/api/],
					// Keep reader fonts for offline reading once they've been used.
					runtimeCaching: [
						{
							urlPattern: /\.woff2$/,
							handler: 'CacheFirst',
							options: { cacheName: 'fonts', expiration: { maxEntries: 40 } },
						},
					],
				},
			}),
		],
		resolve: {
			alias: {
				'@tabler/icons-react': '@tabler/icons-react/dist/esm/icons/index.mjs',
			},
			tsconfigPaths: true,
		},
		optimizeDeps: {
			include: ['@inboxt/common', '@inboxt/ui'],
		},
	};
});
