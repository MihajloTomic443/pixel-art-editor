
<script setup lang="ts">

import { ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'

const loginError = ref('')
const router = useRouter()
const authStore = useAuthStore()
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
async function login() {
  loginError.value = ''
  if (!validateForm()) {
    return
  }
try {
  const response = await fetch('https://pixeldraw.cituljko.pp.ua/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      username: username.value,
      password: password.value
    })
  })

  const data = await response.json()

  if (data.failed) {
    loginError.value = getLoginErrorMessage(data.code)
    return
  }

  authStore.setUser(data.token, data.user_id, data.username)
  authStore.setMessage('Login successful, Welcome back!', 'success')
  router.push('/home')

} catch (error) {
  loginError.value = 'Unable to connect to the server. Please try again'
}

}
function getLoginErrorMessage(code: string) {
  switch (code) {
    case 'INCORRECT_CREDENTIALS':
      return 'Username or password is incorrect'

    case 'LOGGED_IN':
      return 'You are already logged in'

    case 'INVALID_DATA':
      return 'Invalid login data'

    case 'INTERNAL_ERROR':
      return 'Internal server error. Please try again later'

    default:
      return 'Login failed. Please try again'
  }
}
</script>
<template>
  <section class="container mt-5">
    <div class="row justify-content-center">
      <div class="col-md-5">

        <h1 class="text-center mb-4">Login</h1>
        <p v-if="loginError" class="text-danger text-center">
              {{ loginError }}
           </p>
        <!-- @submit reaguje kada se forma pošalje -->
        <!-- .prevent sprečava osvežavanje stranice -->
        <form @submit.prevent="login">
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
