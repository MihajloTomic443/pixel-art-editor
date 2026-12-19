<script setup lang="ts">
import { useAuthStore } from '@/stores/auth';
import { useRouter } from 'vue-router';

const authStore = useAuthStore()
const router = useRouter()

function logOut(){
  const confirmed = confirm('Are you sure you want to log out?')

  if(confirmed){
    authStore.logout()
    authStore.setMessage('You have been logged out successfully.', 'success')
    router.push('/login')
  }

}
</script>
<template>
  <nav class="navbar navbar-expand-lg px-4" style="background-color: #222831; border-bottom: 3px solid #00adb5;">
    <RouterLink to="/home" class="navbar-brand text-white fw-bold">
      <span style="color: #00adb5;">▦</span> Pixel Art
    </RouterLink>

    <div class="navbar-nav ms-auto align-items-center">
      <RouterLink to="/home" class="nav-link">Home</RouterLink>
      <RouterLink to="/gallery" class="nav-link">Gallery</RouterLink>
      <template v-if="authStore.isLoggedIn">
        <RouterLink to="/drawing" class="btn btn-info mx-2">
          + New Drawing
        </RouterLink>

        <span class="nav-link">
          {{ authStore.username }}
        </span>

        <RouterLink
          :to="{ path: '/gallery', query: { author: authStore.userId } }"
          class="nav-link"
        >
          My Gallery
        </RouterLink>

        <a href="#" class="nav-link" @click.prevent="logOut">
          Logout
        </a>

      </template>
      <template v-else>
        <RouterLink to="/login" class="nav-link">Login</RouterLink>
        <RouterLink to="/register" class="nav-link">Register</RouterLink>
      </template>
    </div>
  </nav>
</template>

<style scoped>
.nav-link {
  color: white;
}

.nav-link:hover,
.nav-link.router-link-active {
  color: #00adb5;
}
</style>