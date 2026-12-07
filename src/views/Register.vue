
<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore} from '@/stores/auth'

const authStore = useAuthStore()
const registerError = ref('')
const router = useRouter()
const username = ref('')
const password = ref('')
const repeatPassword = ref('')
const usernameError = ref('')
const passwordError = ref('')
const repeatPasswordError = ref('')

function validateForm() {
  // Resetujemo prethodne greške
  usernameError.value = ''
  passwordError.value = ''
  repeatPasswordError.value = ''

  if (username.value.trim().length === 0) {
    usernameError.value = 'Username cannot be empty'
  } else if (username.value.length < 2 || username.value.length > 32) {
    usernameError.value = 'Username must be between 2 and 32 characters'
  }

  if (password.value.length === 0) {
    passwordError.value = 'Password cannot be empty'
  } else if (password.value.length < 8 || password.value.length > 128) {
    passwordError.value = 'Password must be between 8 and 128 characters'
  } else if (password.value !== repeatPassword.value){
    repeatPasswordError.value = 'Passwords are not the same'
  }
  return !usernameError.value && !passwordError.value && !repeatPasswordError.value
}

async function register() {
  registerError.value = ''
  if(!validateForm()){
    return
  }
  try{
    const response = await fetch('https://pixeldraw.cituljko.pp.ua/api/auth/register', {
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
      registerError.value = getRegisterErrorMessage(data.code)
      return
    }

    authStore.setMessage('Account created successfully! Please log in.', 'success')
    router.push('/login')
  } catch(error){
    registerError.value = 'Unable to connect to the server. Please try'
  }

}
function getRegisterErrorMessage(code: string) {
  switch (code) {
    case 'DUPLICATE_USERNAME':
      return 'This username is already taken'

    case 'INVALID_DATA':
      return 'Invalid registration data'

    case 'LOGGED_IN':
      return 'You are already logged in'
    
    case 'INTERNAL_ERROR':
      return 'Internal server error. Please try again later'

    default:
      return 'Registration failed. Please try again'
  }
}

</script>
<template>
  <section class="container mt-5">
    <div class="row justify-content-center">
      <div class="col-md-5">

        <h1 class="text-center mb-4">Register</h1>
            <p v-if="registerError" class="text-danger text-center">
              {{ registerError }}
           </p>
        <form @submit.prevent="register">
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

          <div class="mb-3">
            <label class="form-label">Repeat password</label>
            <input
              type="password"
              class="form-control"
              placeholder="Repeat password"
              v-model="repeatPassword"
            />
            <p v-if="repeatPasswordError" class="text-danger">
              {{ repeatPasswordError }}
            </p>
          </div>

          <button type="submit" class="btn btn-primary w-100">
            Register
          </button>
        </form>
        

      </div>
    </div>
  </section>
</template>
