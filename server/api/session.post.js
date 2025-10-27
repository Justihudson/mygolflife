// server/api/session.post.ts
export default defineEventHandler(async (event) => {
	const { user } = await readBody(event);
	const session = await getSession(event);

	session.user = user;
	await updateSession(event, session);

	return { success: true };
});
