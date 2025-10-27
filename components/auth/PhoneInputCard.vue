<template>
	<div class="phone-input-card">
		<h4>Sign In</h4>

		<div class="phone-input-group">
			<CountryCodeSelector
				v-model="selectedCountryCode"
				:disabled="loading"
				compact
			/>

			<div class="phone-input">
				<input
					v-model="phoneValue"
					type="tel"
					:placeholder="isInternational ? 'Phone number' : 'Cellphone number'"
					:disabled="loading"
					@keydown.enter="handleEnter"
				/>
			</div>
		</div>

		<div v-if="showButtons" class="button-group">
			<button
				v-if="!isInternational"
				:disabled="!isValidPhone || loading"
				@click="$emit('generate-otp', false)"
			>
				SMS THE PIN TO MY CELL PHONE
			</button>

			<button
				v-if="showEmailButton"
				:disabled="loading"
				@click="handleEmailOTP"
			>
				EMAIL THE PIN TO {{ emailButtonText }}
			</button>
		</div>

		<InternationalModal
			v-model:show="showInternationalModal"
			v-model:email="emailForModal"
			:registered="isRegistered"
			:obfuscated-email="obfuscatedEmail"
			:business="business"
			:error="emailError"
			:loading="loading"
			@submit="handleInternationalSubmit"
		/>
	</div>
</template>

<script setup>
const emit = defineEmits(["generate-otp"]);

// Reactive data
const phoneValue = ref("");
const selectedCountryCode = ref("+27"); // Default to US
const loading = ref(false);
const showInternationalModal = ref(false);
const emailForModal = ref("");
const isRegistered = ref(false);
const obfuscatedEmail = ref("");
const business = ref(null);
const emailError = ref("");

// Computed properties
const isInternational = computed(() => selectedCountryCode.value !== "+27");
const isValidPhone = computed(() => {
	// Basic phone validation - at least 10 digits
	const phoneDigits = phoneValue.value.replace(/\D/g, "");
	return phoneDigits.length >= 10;
});
const showButtons = computed(() => isValidPhone.value);
const showEmailButton = computed(() => {
	// Show email button for international or if user is registered
	return isInternational.value || isRegistered.value;
});
const emailButtonText = computed(() => {
	if (obfuscatedEmail.value) {
		return obfuscatedEmail.value.toUpperCase();
	}
	return "ME";
});

// Methods
const handleEnter = () => {
	if (isValidPhone.value && !loading.value) {
		if (isInternational.value) {
			handleInternationalFlow();
		} else {
			emit("generate-otp", false); // false indicates SMS
		}
	}
};

const handleEmailOTP = async () => {
	if (isInternational.value) {
		handleInternationalFlow();
	} else {
		emit("generate-otp", true); // true indicates email
	}
};

const handleInternationalFlow = async () => {
	try {
		loading.value = true;
		const { checkRegistration } = useAuth();

		const result = await checkRegistration(
			phoneValue.value,
			selectedCountryCode.value
		);

		isRegistered.value = result.registered;
		obfuscatedEmail.value = result.obfuscatedEmail || "";
		business.value = result.business || null;

		showInternationalModal.value = true;
	} catch (error) {
		console.error("Registration check failed:", error);
		emailError.value = "Failed to check registration status";
	} finally {
		loading.value = false;
	}
};

const handleInternationalSubmit = async (useEmail) => {
	try {
		loading.value = true;
		const { generateOTP } = useAuth();

		const payload = {
			phone: selectedCountryCode.value + phoneValue.value,
			method: useEmail ? "email" : "sms",
		};

		if (useEmail && emailForModal.value) {
			payload.email = emailForModal.value;
		}

		await generateOTP(payload);
		showInternationalModal.value = false;

		// Emit success or navigate to verification step
		emit("generate-otp", useEmail);
	} catch (error) {
		console.error("OTP generation failed:", error);
		emailError.value = "Failed to generate OTP";
	} finally {
		loading.value = false;
	}
};

// Watch for phone value changes to reset validation states
watch(phoneValue, () => {
	emailError.value = "";
});

watch(selectedCountryCode, () => {
	emailError.value = "";
});
</script>

<style scoped>
.phone-input-card {
	max-width: 400px;
	margin: 0 auto;
	padding: 20px;
	border: 1px solid #ddd;
	border-radius: 8px;
	background: white;
	box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.phone-input-card h4 {
	text-align: center;
	margin-bottom: 20px;
	color: #333;
}

.phone-input-group {
	display: flex;
	gap: 10px;
	margin-bottom: 20px;
}

.phone-input {
	flex: 1;
}

.phone-input input {
	width: 100%;
	padding: 10px;
	border: 1px solid #ddd;
	border-radius: 4px;
	font-size: 16px;
}

.phone-input input:focus {
	outline: none;
	border-color: #007bff;
	box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
}

.phone-input input:disabled {
	background: #f5f5f5;
	cursor: not-allowed;
}

.button-group {
	display: flex;
	flex-direction: column;
	gap: 10px;
}

.button-group button {
	padding: 12px 20px;
	border: none;
	border-radius: 4px;
	font-size: 14px;
	font-weight: 600;
	cursor: pointer;
	transition: background-color 0.2s;
}

.button-group button:first-child {
	background: #007bff;
	color: white;
}

.button-group button:first-child:hover:not(:disabled) {
	background: #0056b3;
}

.button-group button:last-child {
	background: #6c757d;
	color: white;
}

.button-group button:last-child:hover:not(:disabled) {
	background: #545b62;
}

.button-group button:disabled {
	opacity: 0.6;
	cursor: not-allowed;
}
</style>
