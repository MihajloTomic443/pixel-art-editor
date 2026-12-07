<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

const pictures = ref<any[]>([])
const currentPage = ref(1)
const totalPictures = ref(0)
const limit = 10
const totalPages = computed(() => Math.ceil(totalPictures.value / limit))
const galleryError = ref('')


async function loadPictures() {
  galleryError.value = ''

  try {
    const response = await fetch(`https://pixeldraw.cituljko.pp.ua/api/pictures/?limit=${limit}&page=${currentPage.value}`)
    const data = await response.json()

    if (data.failed) {
      galleryError.value = 'Could not load pictures.'
      return
    }

    pictures.value = data.pictures
    totalPictures.value = data.total

  } catch {
    galleryError.value = 'Could not connect to the server.'
  }
}

onMounted(() => {
  loadPictures()
})

</script>
<template>
  <div class="container py-4">
    <h1>Gallery</h1>

    <p v-if="galleryError" class="text-danger">
      {{ galleryError }}
    </p>

    <p v-else-if="pictures.length === 0">
      No drawings found.
    </p>

    <div v-else class="row">
      <div
        v-for="picture in pictures"
        :key="picture.picture_id"
        class="col-md-4 mb-4"
      >
        <div class="card p-3">
          <h5>{{ picture.name }}</h5>
          <p>Author: {{ picture.author.username }}</p>
          <p>Created: {{ picture.created_at }}</p>
        </div>
      </div>
    </div>
  </div>
</template>