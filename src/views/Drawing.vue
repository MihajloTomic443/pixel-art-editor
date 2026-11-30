
<script setup lang="ts">
import { ref, computed } from 'vue'

const selectedColor = ref('#000000')
const selectedTool = ref('')
const canvasSize = ref(8)
const pixels = ref(Array(24 * 24).fill('#ffffff'))
const isDrawing = ref(false)


function selectTool(tool: string) {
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
</script>

<template>
  <div class="container py-4">
    <h1>New Drawing</h1>
    <p>Create your own pixel art.</p>

    <div class="row mt-4">
      <div class="col-md-3">
        <h3>Tools</h3>

        <button
          class="btn"
          :class="selectedTool === 'pencil' ? 'btn-danger' : 'btn-primary'"
          @click="selectTool('pencil')"
        >
          Pencil
        </button>

        <button
          class="btn ms-2"
          :class="selectedTool === 'eraser' ? 'btn-danger' : 'btn-primary'"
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
          :style="{ cursor: selectedTool !== '' ? 'crosshair' : 'default',
          gridTemplateColumns: `repeat(${canvasSize}, 1fr)` }"
        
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
</style>
