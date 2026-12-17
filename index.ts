import { registerRootComponent } from 'expo';

import App from './App';
import { registerServiceWorker } from './src/registerServiceWorker';

registerRootComponent(App);
registerServiceWorker();
