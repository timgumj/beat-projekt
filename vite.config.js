import {sveltekit} from '@sveltejs/kit/vite';
import config from './pages-adapter.js';
export default {plugins:[sveltekit(config.kit)]};
