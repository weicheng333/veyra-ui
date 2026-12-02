<template>
  <p class="text-center demonstration">normal vertical layout</p>
  <v-carousel height="200px" direction="vertical" :autoplay="false">
    <v-carousel-item v-for="item in 4" :key="item">
      <h3 text="2xl" justify="center">{{ item }}</h3>
    </v-carousel-item>
  </v-carousel>
  <p class="text-center demonstration">card vertical layout</p>
  <v-carousel
    height="400px"
    direction="vertical"
    type="card"
    :autoplay="false"
  >
    <v-carousel-item v-for="item in 4" :key="item">
      <h3 text="2xl" justify="center">{{ item }}</h3>
    </v-carousel-item>
  </v-carousel>
</template>

<style scoped>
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

.text-center { text-align: center; }
</style>

<script setup lang="ts">
import { VCarousel, VCarouselItem } from '@veyra-ui/theme-soft-relief'
</script>
