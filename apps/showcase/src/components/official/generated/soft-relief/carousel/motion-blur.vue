<template>
  <div class="block text-center">
    <span class="demonstration">Motion blur the switch (default)</span>
    <v-carousel height="200px" motion-blur>
      <v-carousel-item v-for="item in 4" :key="item">
        <h3 class="small justify-center" text="2xl">{{ item }}</h3>
      </v-carousel-item>
    </v-carousel>
  </div>
  <p class="text-center demonstration">Vertical effect</p>
  <v-carousel
    height="200px"
    direction="vertical"
    motion-blur
    :autoplay="false"
  >
    <v-carousel-item v-for="item in 4" :key="item">
      <h3 text="2xl" justify="center">{{ item }}</h3>
    </v-carousel-item>
  </v-carousel>
</template>

<style scoped>
.demonstration {
  color: var(--el-text-color-secondary);
}

.el-carousel__item h3 {
  color: #475669;
  opacity: 0.75;
  line-height: 200px;
  margin: 0;
  text-align: center;
}

.el-carousel__item:nth-child(2n) {
  background-color: #99a9bf;
}

.el-carousel__item:nth-child(2n + 1) {
  background-color: #d3dce6;
}

.block { display: block; }
.justify-center { justify-content: center; }
.text-center { text-align: center; }
</style>

<script setup lang="ts">
import { VCarousel, VCarouselItem } from '@veyra-ui/theme-soft-relief'
</script>
