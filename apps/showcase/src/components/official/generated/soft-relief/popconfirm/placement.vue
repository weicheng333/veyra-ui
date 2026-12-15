<template>
  <div class="popconfirm-base-box">
    <div class="row center">
      <v-popconfirm
        class="box-item"
        title="Top Left prompts info"
        placement="top-start"
      >
        <template #reference>
          <v-button>top-start</v-button>
        </template>
      </v-popconfirm>
      <v-popconfirm
        class="box-item"
        title="Top Center prompts info"
        placement="top"
      >
        <template #reference>
          <v-button>top</v-button>
        </template>
      </v-popconfirm>
      <v-popconfirm
        class="box-item"
        title="Top Right prompts info"
        placement="top-end"
      >
        <template #reference>
          <v-button>top-end</v-button>
        </template>
      </v-popconfirm>
    </div>
    <div class="row">
      <v-popconfirm
        class="box-item"
        title="Left Top prompts info"
        placement="left-start"
      >
        <template #reference>
          <v-button>left-start</v-button>
        </template>
      </v-popconfirm>
      <v-popconfirm
        class="box-item"
        title="Right Top prompts info"
        placement="right-start"
      >
        <template #reference>
          <v-button>right-start</v-button>
        </template>
      </v-popconfirm>
    </div>
    <div class="row">
      <v-popconfirm
        class="box-item"
        title="Left Center prompts info"
        placement="left"
      >
        <template #reference>
          <v-button class="mt-3 mb-3">left</v-button>
        </template>
      </v-popconfirm>
      <v-popconfirm
        class="box-item"
        title="Right Center prompts info"
        placement="right"
      >
        <template #reference>
          <v-button>right</v-button>
        </template>
      </v-popconfirm>
    </div>
    <div class="row">
      <v-popconfirm
        class="box-item"
        title="Left Bottom prompts info"
        placement="left-end"
      >
        <template #reference>
          <v-button>left-end</v-button>
        </template>
      </v-popconfirm>
      <v-popconfirm
        class="box-item"
        title="Right Bottom prompts info"
        placement="right-end"
      >
        <template #reference>
          <v-button>right-end</v-button>
        </template>
      </v-popconfirm>
    </div>
    <div class="row center">
      <v-popconfirm
        class="box-item"
        title="Bottom Left prompts info"
        placement="bottom-start"
      >
        <template #reference> <v-button>bottom-start</v-button></template>
      </v-popconfirm>
      <v-popconfirm
        class="box-item"
        title="Bottom Center prompts info"
        placement="bottom"
      >
        <template #reference> <v-button>bottom</v-button></template>
      </v-popconfirm>
      <v-popconfirm
        class="box-item"
        title="Bottom Right prompts info"
        placement="bottom-end"
      >
        <template #reference>
          <v-button>bottom-end</v-button>
        </template>
      </v-popconfirm>
    </div>
  </div>
</template>

<style scoped>
.popconfirm-base-box {
  width: 600px;
}

.popconfirm-base-box .row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.popconfirm-base-box .center {
  justify-content: center;
}

.popconfirm-base-box .box-item {
  width: 110px;
  margin-top: 10px;
}
</style>

<script setup lang="ts">
import { VButton, VPopconfirm } from '@veyra-ui/theme-soft-relief'
</script>
