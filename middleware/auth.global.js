// middleware/auth.global.js
export default defineNuxtRouteMiddleware((to, from) => {
	const { isLoggedIn } = useAuth();
	if (!isLoggedIn.value && to.path.startsWith("/dashboard")) {
		return navigateTo("/login");
	}
});
