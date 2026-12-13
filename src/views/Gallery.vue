<script setup lang="ts">
import { ref, computed, onMounted, } from 'vue'
import { useRouter } from 'vue-router'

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
  } finally {
    isLoading.value = false
  }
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

onMounted(() => {
  loadPictures()
})

</script>
<template>
  <div class="container py-4">
    <h1>Gallery</h1>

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
              Author: {{ picture.author.username }}
            </p>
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
    <div v-if="totalPages > 0" class="d-flex align-items-center gap-3 mt-3">
      <button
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