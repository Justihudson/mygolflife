export default defineEventHandler(async (event) => {
	const cookie = getCookie(event, "session");
	if (!cookie) throw createError({ statusCode: 401, message: "Not logged in" });
	return { user: JSON.parse(cookie) };
});
