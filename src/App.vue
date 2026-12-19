
<script setup lang="ts">

import AppNavbar from './components/AppNavbar.vue'
import { useAuthStore } from './stores/auth';
import { useSocketStore } from './stores/SocketStore';

const socketStore = useSocketStore();

socketStore.bindEvents();
socketStore.connect();
const authStore = useAuthStore()
</script>

<template>
  <AppNavbar />

  <div
    v-if="authStore.message"
    class="alert mx-4 mt-3"
    :class="'alert-' + authStore.messageType"
    role="alert"
  >
    {{ authStore.message }}

    <button
      type="button"
      class="btn-close float-end"
      @click="authStore.clearMessage()"
    ></button>
  </div>
  <main>
    <RouterView />
  </main>
</template>
// npm.cmd run dev