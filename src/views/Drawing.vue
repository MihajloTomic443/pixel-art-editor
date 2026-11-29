
<script setup lang="ts">
import { ref } from 'vue'

const selectedColor = ref('#000000')
const selectedTool = ref('')
const pixels = ref(Array(32 * 32).fill('#ffffff'))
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
      </div>

      <div class="col-md-9">
        <h3>Canvas</h3>

        <div
          class="canvas"
          :style="{ cursor: selectedTool !== '' ? 'crosshair' : 'default' }"
          @mouseup="stopDrawing"
          @mouseleave="stopDrawing"
        >
          <div
            v-for="(color, index) in pixels"
            :key="index"
            class="pixel"
            :style="{ backgroundColor: color }"
            @mousedown.prevent="startDrawing(index)"
            @mouseenter="draw(index)"
          ></div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.canvas {
  display: grid;
  grid-template-columns: repeat(32, 1fr);
  width: 100%;
  max-width: 600px;
  aspect-ratio: 1;
  border: 1px solid #ccc;
}

.pixel {
  border: 1px solid #eee;
}
</style>
