<template>
	<div
		v-if="show"
		class="modal-overlay"
		@click.self="$emit('update:show', false)"
	>
		<div class="modal-content">
			<div class="modal-header">
				<h5>International Phone Number</h5>
				<button @click="$emit('update:show', false)" class="close-btn">
					&times;
				</button>
			</div>

			<div class="modal-body">
				<div v-if="registered">
					<p>We found your account!</p>
					<div v-if="business">
						<p><strong>Business:</strong> {{ business.name }}</p>
					</div>
					<p>Choose how you'd like to receive your PIN:</p>
				</div>
				<div v-else>
					<p>We don't have an account for this number yet.</p>
					<p>Please provide your email address to create an account:</p>
					<input
						v-model="emailValue"
						type="email"
						placeholder="Enter your email address"
						class="email-input"
						:disabled="loading"
					/>
				</div>

				<div v-if="error" class="error-message">
					{{ error }}
				</div>
			</div>

			<div class="modal-footer">
				<button
					@click="handleSubmit(false)"
					:disabled="loading"
					class="btn btn-primary"
				>
					{{ loading ? "Sending..." : "Send SMS" }}
				</button>

				<button
					@click="handleSubmit(true)"
					:disabled="loading || (!registered && !emailValue)"
					class="btn btn-secondary"
				>
					{{ loading ? "Sending..." : "Send Email" }}
				</button>
			</div>
		</div>
	</div>
</template>

<script setup>
const props = defineProps({
	show: Boolean,
	email: String,
	registered: Boolean,
	obfuscatedEmail: String,
	business: Object,
	error: String,
	loading: Boolean,
});

const emit = defineEmits(["update:show", "update:email", "submit"]);

const emailValue = computed({
	get: () => props.email,
	set: (value) => emit("update:email", value),
});

const handleSubmit = (useEmail) => {
	emit("submit", useEmail);
};
</script>

<style scoped>
.modal-overlay {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background: rgba(0, 0, 0, 0.5);
	display: flex;
	align-items: center;
	justify-content: center;
	z-index: 1000;
}

.modal-content {
	background: white;
	border-radius: 8px;
	max-width: 500px;
	width: 90%;
	max-height: 90vh;
	overflow-y: auto;
}

.modal-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 20px;
	border-bottom: 1px solid #eee;
}

.modal-header h5 {
	margin: 0;
	font-size: 18px;
}

.close-btn {
	background: none;
	border: none;
	font-size: 24px;
	cursor: pointer;
	padding: 0;
	width: 30px;
	height: 30px;
	display: flex;
	align-items: center;
	justify-content: center;
}

.modal-body {
	padding: 20px;
}

.email-input {
	width: 100%;
	padding: 10px;
	border: 1px solid #ddd;
	border-radius: 4px;
	margin-top: 10px;
	font-size: 14px;
}

.error-message {
	color: #dc3545;
	margin-top: 10px;
	padding: 10px;
	background: #f8d7da;
	border: 1px solid #f5c6cb;
	border-radius: 4px;
}

.modal-footer {
	padding: 20px;
	border-top: 1px solid #eee;
	display: flex;
	gap: 10px;
	justify-content: flex-end;
}

.btn {
	padding: 10px 20px;
	border: none;
	border-radius: 4px;
	cursor: pointer;
	font-size: 14px;
}

.btn-primary {
	background: #007bff;
	color: white;
}

.btn-secondary {
	background: #6c757d;
	color: white;
}

.btn:disabled {
	opacity: 0.6;
	cursor: not-allowed;
}
</style>
