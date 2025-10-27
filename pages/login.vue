<template>
	<div class="container py-5">
		<div v-if="!otpSent" class="login-form">
			<h4>Sign In</h4>

			<div class="phone-input-group">
				<select v-model="selectedCountryCode" class="country-select">
					<option value="+27">🇿🇦 +27</option>
					<option value="+1">🇺🇸 +1</option>
					<option value="+44">🇬🇧 +44</option>
				</select>

				<input
					v-model="phoneValue"
					type="tel"
					placeholder="Enter phone number"
					class="phone-input"
					@keydown.enter="sendOtp"
				/>
			</div>

			<div v-if="isValidPhone" class="button-group">
				<button @click="sendOtp" class="btn btn-primary" :disabled="loading">
					{{ loading ? "Sending..." : "Send SMS Code" }}
				</button>
			</div>

			<div v-if="error" class="error-message">
				{{ error }}
			</div>
		</div>

		<div v-else class="otp-verification">
			<h4>Enter Verification Code</h4>
			<p>Enter the OTP sent to {{ fullPhone }} via {{ method }}</p>
			<input
				v-model="otp"
				class="otp-input"
				placeholder="Enter 6-digit code"
				maxlength="6"
				@keydown.enter="verifyOtp"
			/>
			<div class="button-group">
				<button
					@click="verifyOtp"
					class="btn btn-success"
					:disabled="loading || otp.length !== 6"
				>
					{{ loading ? "Verifying..." : "Verify Code" }}
				</button>
				<button
					@click="goBack"
					class="btn btn-outline-secondary"
					:disabled="loading"
				>
					Back
				</button>
			</div>

			<div v-if="error" class="error-message">
				{{ error }}
			</div>
		</div>
	</div>
</template>

<script setup>
const { generateOTP, validateOTP, user } = useAuth();

// Reactive data
const otpSent = ref(false);
const otp = ref("");
const method = ref("sms");
const selectedCountryCode = ref("+27");
const phoneValue = ref("");
const loading = ref(false);
const error = ref("");

// Computed
const isValidPhone = computed(() => {
	const phoneDigits = phoneValue.value.replace(/\D/g, "");
	return phoneDigits.length >= 9;
});

const fullPhone = computed(() => {
	return phoneValue.value;
});

// Methods
const sendOtp = async () => {
	if (!isValidPhone.value) return;

	try {
		loading.value = true;
		error.value = "";

		await generateOTP({
			phone: fullPhone.value,
			method: method.value,
		});

		otpSent.value = true;
	} catch (err) {
		error.value = err.data?.message || "Failed to send OTP";
	} finally {
		loading.value = false;
	}
};

const verifyOtp = async () => {
	if (otp.value.length !== 6) return;

	try {
		loading.value = true;
		error.value = "";

		const result = await validateOTP({
			phone: fullPhone.value,
			otp: otp.value,
		});

		if (result.user) {
			// Successfully logged in
			if (result.user.isExistingUser) {
				// Existing user - go to dashboard
				await navigateTo("/dashboard");
			} else if (result.user.needsProfile) {
				// New user - go to profile creation
				await navigateTo("/profile/create");
			} else {
				// Default redirect
				await navigateTo("/");
			}
		}
	} catch (err) {
		error.value = err.data?.message || "Invalid or expired code";
	} finally {
		loading.value = false;
	}
};

const goBack = () => {
	otpSent.value = false;
	otp.value = "";
	error.value = "";
};

// Watch for user login to redirect
watch(user, (newUser) => {
	if (newUser) {
		navigateTo("/");
	}
});
</script>

<style scoped>
.container {
	max-width: 500px;
	margin: 0 auto;
}

.login-form,
.otp-verification {
	text-align: center;
	padding: 30px;
	border: 1px solid #ddd;
	border-radius: 8px;
	background: white;
	box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.login-form h4,
.otp-verification h4 {
	margin-bottom: 20px;
	color: #333;
}

.phone-input-group {
	display: flex;
	gap: 10px;
	margin-bottom: 20px;
}

.country-select {
	padding: 12px;
	border: 1px solid #ddd;
	border-radius: 4px;
	font-size: 14px;
	min-width: 100px;
}

.phone-input {
	flex: 1;
	padding: 12px;
	border: 1px solid #ddd;
	border-radius: 4px;
	font-size: 16px;
}

.phone-input:focus,
.country-select:focus {
	outline: none;
	border-color: #007bff;
	box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
}

.otp-input {
	width: 200px;
	text-align: center;
	font-size: 24px;
	letter-spacing: 0.5em;
	padding: 15px;
	border: 2px solid #ddd;
	border-radius: 8px;
	margin-bottom: 20px;
}

.otp-input:focus {
	outline: none;
	border-color: #007bff;
	box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.25);
}

.button-group {
	display: flex;
	gap: 10px;
	justify-content: center;
	margin-top: 20px;
}

.btn {
	padding: 12px 24px;
	border: none;
	border-radius: 6px;
	font-weight: 600;
	cursor: pointer;
	transition: all 0.2s;
}

.btn-primary {
	background: #007bff;
	color: white;
}

.btn-primary:hover:not(:disabled) {
	background: #0056b3;
}

.btn-success {
	background: #28a745;
	color: white;
}

.btn-success:hover:not(:disabled) {
	background: #218838;
}

.btn-outline-secondary {
	background: transparent;
	color: #6c757d;
	border: 2px solid #6c757d;
}

.btn-outline-secondary:hover:not(:disabled) {
	background: #6c757d;
	color: white;
}

.btn:disabled {
	opacity: 0.6;
	cursor: not-allowed;
}

.error-message {
	color: #dc3545;
	margin-top: 15px;
	padding: 10px;
	background: #f8d7da;
	border: 1px solid #f5c6cb;
	border-radius: 4px;
}

.otp-verification p {
	margin-bottom: 20px;
	color: #666;
}
</style>
