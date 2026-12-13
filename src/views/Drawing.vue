
<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const isOwner = ref(true)
const route = useRoute()
const authStore = useAuthStore()
const saveError = ref('')
const selectedColor = ref('#000000')
const selectedTool = ref('')
const canvasSize = ref(8)
const pixels = ref(Array(24 * 24).fill('#ffffff'))
const isDrawing = ref(false)
const drawingName = ref('')
const pictureId = ref<string | null>(null)

function selectTool(tool: string) {

  if (!isOwner.value) {
    return
  }

  if (selectedTool.value === tool) {
    selectedTool.value = ''
    stopDrawing()
  } else {
    selectedTool.value = tool
  }
}

function startDrawing(index: number) {
  if (selectedTool.value === 'pencil') {
    isDrawing.value = true
    pixels.value[index] = selectedColor.value
  } else if(selectedTool.value === 'eraser'){
    isDrawing.value = true
    pixels.value[index] = '#ffffff'
  }
}

function draw(index: number) {
  if (isDrawing.value) {
    if(selectedTool.value === 'pencil'){
      pixels.value[index] = selectedColor.value
    }else{
      pixels.value[index] = '#ffffff'
    }
    
  } 
}

function stopDrawing() {
  isDrawing.value = false
}

function resetDrawing() {
  isOwner.value = true
  saveError.value = ''
  selectedColor.value = '#000000'
  selectedTool.value = ''
  canvasSize.value = 8
  pixels.value = Array(24 * 24).fill('#ffffff')
  isDrawing.value = false
  drawingName.value = ''
  pictureId.value = null
}

const visiblePixels = computed(() => {
const result = []

  for (let row = 0; row < canvasSize.value; row++) {
    for (let col = 0; col < canvasSize.value; col++) {
      result.push({
        index: row * 24 + col,
        color: pixels.value[row * 24 + col]
      })
    }
  }

  return result
})


function createPictureData() {
  const pictureData: string[][] = []

  for (let col = 0; col < canvasSize.value; col++) {
    const column: string[] = []

    for (let row = 0; row < canvasSize.value; row++) {
      const index = row * 24 + col
      column.push(pixels.value[index])
    }

    pictureData.push(column)
  }

  return pictureData
}

async function loadDrawing() {
  const id = route.params.pictureId

  if (!id) {
    return
  }

  saveError.value = ''

  try {
    const response = await fetch(
      `https://pixeldraw.cituljko.pp.ua/api/pictures/${id}`
    )

    const data = await response.json()

    if (data.failed) {
      saveError.value = 'Could not load drawing.'
      return
    }

    const picture = data.picture
    isOwner.value = picture.author.user_id === authStore.userId
    pictureId.value = picture.picture_id
    drawingName.value = picture.name

    const size = picture.picture_data.length
    canvasSize.value = size

    pixels.value = Array(24 * 24).fill('#ffffff')

    for (let row = 0; row < size; row++) {
      for (let col = 0; col < size; col++) {
        const index = row * 24 + col
        pixels.value[index] = picture.picture_data[col][row]
      }
    }

  } catch {
    saveError.value = 'Could not connect to the server.'
  }
}


async function saveDrawing() {
  saveError.value = ''

  if (drawingName.value.trim() === '') {
    saveError.value = 'Please enter a drawing name.'
    return
  }

  if (drawingName.value.trim().length > 40) {
    saveError.value = 'Drawing name cannot be longer than 40 characters.'
    return
  }
    const isEditing = pictureId.value !== null
    const url = isEditing
    ? `https://pixeldraw.cituljko.pp.ua/api/pictures/${pictureId.value}`
    : 'https://pixeldraw.cituljko.pp.ua/api/pictures/'

    const method = isEditing ? 'PATCH' : 'POST'

  try {
    const response = await fetch(url, {
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authStore.token}`
      },
      body: JSON.stringify({
        name: drawingName.value.trim(),
        picture_data: createPictureData()
      })
    })

    const data = await response.json()

    if (data.failed) {
      if (data.code === 'NOT_AUTHENTICATED') {
        saveError.value = 'You must be logged in to save a drawing.'
      } else if (data.code === 'NOT_YOURS') {
        saveError.value = 'You can only edit your own drawings.'
      } else if (data.code === 'NO_SUCH_ENTITY') {
        saveError.value = 'Drawing not found.'
      } else if (data.code === 'BAD_PICTURE_DATA') {
        saveError.value = 'Invalid drawing data.'
      } else if (data.code === 'INVALID_DATA') {
        saveError.value = 'Invalid drawing information.'
      } else if (data.code === 'INTERNAL_ERROR') {
        saveError.value = 'Server error. Please try again later.'
      } else {
        saveError.value = 'Something went wrong while saving the drawing.'
      }

    return
  }
    if (!isEditing) {
      pictureId.value = data.picture_id
    }

    if (isEditing) {
      authStore.setMessage('Drawing updated successfully!', 'success')
    } else {
      authStore.setMessage('Drawing saved successfully!', 'success')
    }
    
  } catch {
    saveError.value = 'Could not connect to the server. Please try again.'
  }
}

watch(
  () => route.params.pictureId,
  (id) => {
    if (id) {
      loadDrawing()
    } else {
      resetDrawing()
    }
  },
  { immediate: true }
)
</script>

<template>
  <div class="container py-4">
    <div class="d-flex align-items-center gap-3 mb-4">
      <label for="drawingName" class="form-label mb-0 fs-5 fw-semibold">
        Drawing name:
      </label>

      <input
        id="drawingName"
        type="text"
        class="form-control drawing-name-input"
        v-model="drawingName"
        placeholder="Enter drawing name"
        :disabled="pictureId !== null && !isOwner"
      >
    </div>
    <div class="row mt-4">
      <div class="col-md-3">
        <h3>Tools</h3>

        <button
          class="btn"
          :class="selectedTool === 'pencil' ? 'btn-danger' : 'btn-primary'"
          :disabled="!isOwner"
          @click="selectTool('pencil')"
        >
          Pencil
        </button>

        <button
          class="btn ms-2"
          :class="selectedTool === 'eraser' ? 'btn-danger' : 'btn-primary'"
          :disabled="!isOwner"
          @click="selectTool('eraser')"
        >
          Eraser
        </button>

        <div class="mt-3">
          <label for="color" class="form-label">Choose color:</label>
          <input
            id="color"
            type="color"
            class="form-control form-control-color"
            v-model="selectedColor"
          >
        </div>
          <div class="mt-3">
            <label for="canvasSize" class="form-label">
              Canvas size:
            </label>

            <select id="canvasSize" class="form-select" v-model="canvasSize">

              <option v-for="size in 24" :key="size" :value="size">
               {{ size }} x {{ size }}
              </option>
            </select>
          </div>
      </div>

        <div class="col-md-9">
          <h3>Canvas</h3>

          <div
            class="canvas"
            :style="{
              cursor: selectedTool !== '' ? 'crosshair' : 'default',
              gridTemplateColumns: `repeat(${canvasSize}, 1fr)`
            }"
            @mouseup="stopDrawing"
            @mouseleave="stopDrawing"
          >
            <div
              v-for="pixel in visiblePixels"
              :key="pixel.index"
              class="pixel"
              :style="{ backgroundColor: pixel.color }"
              @mousedown.prevent="startDrawing(pixel.index)"
              @mouseenter="draw(pixel.index)"
            ></div>
          </div>
        </div>

        <button class="btn btn-success mt-3" @click="saveDrawing">
          Save Drawing
        </button>

        <p v-if="saveError" class="text-danger mt-2">
          {{ saveError }}
        </p>
        </div>
  </div>
</template>


<style scoped>
.canvas {
  display: grid;
  width: 100%;
  max-width: 600px;
  aspect-ratio: 1;
  border: 1px solid #ccc;
}

.pixel {
  border: 1px solid #eee;
}
.drawing-name-input {
  max-width: 350px;
  font-size: 18px;
}
</style>
