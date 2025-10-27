export default defineEventHandler(async (event) => {
	// Clear the session cookie
	deleteCookie(event, "session");

	return { success: true };
});
