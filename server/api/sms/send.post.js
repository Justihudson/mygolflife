import { SMSService, MockSMSService } from "../../utils/smsService";

export default defineEventHandler(async (event) => {
	const { cell, message } = await readBody(event);

	const config = useRuntimeConfig();

	// Use mock service if no real credentials are provided
	const useRealSMS =
		config.smsApiId && config.smsApiSecret && config.smsApiBaseUrl;
	console.log(config.smsApiId);

	const smsService = useRealSMS
		? new SMSService({
				id: config.smsApiId,
				secret: config.smsApiSecret,
				baseUrl: config.smsApiBaseUrl,
		  })
		: new MockSMSService();

	const messageId = await smsService.sendMessage(cell, message);
	return { messageId, method: useRealSMS ? "real" : "mock" };
});
