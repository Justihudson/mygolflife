// plugins/bootstrap.client.js
import * as bootstrap from "bootstrap";
window.bootstrap = bootstrap;

import "bootstrap/dist/css/bootstrap.min.css";

console.log("Bootstrap plugin loaded!");

export default defineNuxtPlugin(() => {
	// No additional code needed
});
