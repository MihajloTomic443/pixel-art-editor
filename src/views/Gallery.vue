<script setup lang="ts">
import { ref, computed, watch, } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const route = useRoute()
const router = useRouter()
const pictures = ref<any[]>([])
const currentPage = ref(1)
const totalPictures = ref(0)
const limit = 10
const totalPages = computed(() => Math.ceil(totalPictures.value / limit))
const galleryError = ref('')
const isLoading = ref(false)

function openDrawing(pictureId: string) {
  router.push(`/drawing/${pictureId}`)
}

async function loadPictures() {
  galleryError.value = ''
  isLoading.value = true

  try {
    const author = route.query.author

    let url = `https://pixeldraw.cituljko.pp.ua/api/pictures/?limit=${limit}&page=${currentPage.value}`

    if (author) {
        url += `&author=${author}`
    }

    const response = await fetch(url)

    const data = await response.json()

    if (data.failed) {
      galleryError.value = 'Could not load pictures.'
      return
    }

    pictures.value = data.pictures
    totalPictures.value = data.total
  } catch {
    galleryError.value = 'Could not connect to the server.'
  } finally {
    isLoading.value = false
  }
}

function filterByAuthor(authorId: string) {
  router.push({
    path: '/gallery',
    query: { author: authorId }
  })
}

function getThumbnailPixels(picture: any) {
  const result = []
  const size = picture.picture_data.length

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      result.push(picture.picture_data[x][y])
    }
  }

  return result
}


function previousPage() {
  if (currentPage.value > 1) {
    currentPage.value--
    loadPictures()
  }
}

function nextPage() {
  if (currentPage.value < totalPages.value) {
    currentPage.value++
    loadPictures()
  }
}
async function deletePicture(pictureId: string) {
  const confirmed = confirm('Are you sure you want to delete this drawing?')

  if (!confirmed) {
    return
  }

  try {
    const response = await fetch(
      `https://pixeldraw.cituljko.pp.ua/api/pictures/${pictureId}`,
      {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${authStore.token}`
        }
      }
    )

    const data = await response.json()

    if (data.failed) {
      galleryError.value = 'Could not delete drawing.'
      return
    }

    authStore.setMessage('Drawing deleted successfully!', 'success')

    loadPictures()

  } catch {
    galleryError.value = 'Could not connect to the server.'
  }
}

async function renamePicture(pictureId: string, oldName: string) {
  const newName = prompt('Enter new drawing name:', oldName)

  if (newName === null) {
    return
  }

  if (newName.trim() === '') {
    galleryError.value = 'Drawing name cannot be empty.'
    return
  }

  if (newName.trim().length > 40) {
    galleryError.value = 'Drawing name cannot be longer than 40 characters.'
    return
  }

  try {
    const response = await fetch(
      `https://pixeldraw.cituljko.pp.ua/api/pictures/${pictureId}`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authStore.token}`
        },
        body: JSON.stringify({
          name: newName.trim()
        })
      }
    )

    const data = await response.json()

    if (data.failed) {
      galleryError.value = 'Could not rename drawing.'
      return
    }

    authStore.setMessage('Drawing renamed successfully!', 'success')

    loadPictures()

  } catch {
    galleryError.value = 'Could not connect to the server.'
  }
}
watch(
  () => route.query.author,
  () => {
    currentPage.value = 1
    loadPictures()
  },
  { immediate: true }
)

</script>
<template>
  <div class="container py-4">
    <h1>Gallery</h1>
    <button
      v-if="route.query.author"
      class="btn btn-outline-secondary mb-3"
      @click="router.push('/gallery')"
    >
      Show all drawings
</button>
    <p v-if="isLoading">
      Loading drawings...
    </p>

    <p v-else-if="galleryError" class="text-danger">
      {{ galleryError }}
    </p>

    <p v-else-if="pictures.length === 0">
      No drawings found.
    </p>

  <div v-else class="row">
    <div v-for="picture in pictures" :key="picture.picture_id"  class="col-md-4 mb-4"> 
      <div class="card p-3 h-100"  @click="openDrawing(picture.picture_id)"  style="cursor: pointer;">
        <div class="d-flex align-items-center justify-content-between gap-3">

          <div>
            <h5>{{ picture.name }}</h5>
            <p class="mb-1">
              Author:
              <a
                href="#"
                @click.prevent.stop="filterByAuthor(picture.author.user_id)"
              >
                {{ picture.author.username }}
              </a>
            </p>
            <button
              v-if="picture.author.user_id === authStore.userId"
              class="btn btn-danger btn-sm mt-2"
              @click.stop="deletePicture(picture.picture_id)"
            >
              Delete
            </button>
            <button
              v-if="picture.author.user_id === authStore.userId"
              class="btn btn-primary btn-sm mt-2 me-2"
              @click.stop="renamePicture(picture.picture_id, picture.name)"
            >
              Rename
            </button>
            <p class="mb-0 text-muted">
              Created: {{ picture.created_at }}
            </p>
          </div>

        <div class="thumbnail" :style="{ gridTemplateColumns: `repeat(${picture.picture_data.length}, 1fr)`}">
          <div v-for="(pixel, index) in getThumbnailPixels(picture)":key="index" class="thumbnail-pixel" :style="{ backgroundColor: pixel }">
          </div>
        </div>

      </div>
      
</div>

      </div>
    </div>
<div v-if="totalPages > 0" class="d-flex align-items-center justify-content-center gap-3 mt-3">      <button
        class="btn btn-primary"
        @click="previousPage"
        :disabled="currentPage === 1 || isLoading"
      >
        Previous
      </button>

      <span>
        Page {{ currentPage }} of {{ totalPages }}
      </span>

      <button
        class="btn btn-primary"
        @click="nextPage"
        :disabled="currentPage === totalPages || isLoading"
      >
        Next
      </button>
    </div>
  </div>
</template>

<style scoped>


.thumbnail {
  display: grid;
  width: 110px;
  height: 110px;
  flex-shrink: 0;
  border: 1px solid #ccc;
  background-color: white;
}

.thumbnail-pixel {
  width: 100%;
  height: 100%;
}


</style>