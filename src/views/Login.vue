
<script setup lang="ts">
import { ref } from 'vue'

const username = ref('')
const password = ref('')
const usernameError = ref('')
const passwordError = ref('')

function validateForm() {
  // Resetujemo prethodne greške
  usernameError.value = ''
  passwordError.value = ''

  if (username.value.trim().length === 0) {
    usernameError.value = 'Username cannot be empty'
  } else if (username.value.length < 2 || username.value.length > 32) {
    usernameError.value = 'Username must be between 2 and 32 characters'
  }

  if (password.value.length === 0) {
    passwordError.value = 'Password cannot be empty'
  } else if (password.value.length < 8 || password.value.length > 128) {
    passwordError.value = 'Password must be between 8 and 128 characters'
  }
  return !usernameError.value && !passwordError.value
}


</script>
<template>
  <section class="container mt-5">
    <div class="row justify-content-center">
      <div class="col-md-5">

        <h1 class="text-center mb-4">Login</h1>
        <!-- @submit reaguje kada se forma pošalje -->
        <!-- .prevent sprečava osvežavanje stranice -->
        <form @submit.prevent="validateForm">
          <div class="mb-3">
            <label class="form-label">Username</label>
            <input
              type="text"
              class="form-control"
              placeholder="Enter username"
              v-model="username"
            />
             <p v-if="usernameError" class="text-danger">
              {{ usernameError }}
             </p>
             <!-- v-if prikazuje element samo ako promenljiva sadrži tekst -->
          </div>

          <div class="mb-3">
            <label class="form-label">Password</label>
            <input
              type="password"
              class="form-control"
              placeholder="Enter password"
              v-model="password"
            />
            <p v-if="passwordError" class="text-danger">
              {{ passwordError }}
            </p>
          </div>

          <button type="submit" class="btn btn-primary w-100">
            Login
          </button>
        </form>
        

      </div>
    </div>
  </section>
</template>
