// https://nuxt.com/docs/api/configuration/nuxt-config
import fs from "fs";
import path from "path";

const isDev = process.env.NODE_ENV === "development";

export default defineNuxtConfig({
	compatibilityDate: "2025-07-15",
	devtools: { enabled: true },
	css: ["bootstrap/dist/css/bootstrap.min.css"],

	runtimeConfig: {
		smsApiId: process.env.SMS_API_ID,
		smsApiSecret: process.env.SMS_API_SECRET,
		smsApiBaseUrl: process.env.SMS_API_BASE_URL,
		customerServiceUrl:
			process.env.CS_BASE_URL || "http://customer-service.morecorp.co.za",
		public: {
			businesses: {
				"mycyclelife.co.za": {
					business: "cycling",
					businessName: "MyCycleLife",
					businessKey: "MCL",
				},
				"mygolflife.co.za": {
					business: "golf",
					businessName: "MyGolfLife",
					businessKey: "MGL",
				},
			},
		},
	},

	vite: {
		server: {
			...(isDev && {
				https: {
					key: fs.readFileSync(path.resolve("./ssl/server.key")),
					cert: fs.readFileSync(path.resolve("./ssl/server.crt")),
				},
			}),
		},
	},
});
