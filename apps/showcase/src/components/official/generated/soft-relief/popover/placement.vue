<template>
  <div class="popover-base-box">
    <div class="row center">
      <v-popover
        title="Title"
        content="Top Left prompts info"
        placement="top-start"
      >
        <template #reference>
          <v-button>top-start</v-button>
        </template>
      </v-popover>
      <v-popover
        title="Title"
        content="Top Center prompts info"
        placement="top"
      >
        <template #reference>
          <v-button>top</v-button>
        </template>
      </v-popover>
      <v-popover
        title="Title"
        content="Top Right prompts info"
        placement="top-end"
      >
        <template #reference>
          <v-button>top-end</v-button>
        </template>
      </v-popover>
    </div>
    <div class="row">
      <v-popover
        title="Title"
        content="Left Top prompts info"
        placement="left-start"
      >
        <template #reference>
          <v-button>left-start</v-button>
        </template>
      </v-popover>
      <v-popover
        title="Title"
        content="Right Top prompts info"
        placement="right-start"
      >
        <template #reference>
          <v-button>right-start</v-button>
        </template>
      </v-popover>
    </div>
    <div class="row">
      <v-popover
        title="Title"
        content="Left Center prompts info"
        placement="left"
      >
        <template #reference>
          <v-button class="mt-3 mb-3">left</v-button>
        </template>
      </v-popover>
      <v-popover
        title="Title"
        content="Right Center prompts info"
        placement="right"
      >
        <template #reference>
          <v-button>right</v-button>
        </template>
      </v-popover>
    </div>
    <div class="row">
      <v-popover
        title="Title"
        content="Left Bottom prompts info"
        placement="left-end"
      >
        <template #reference>
          <v-button>left-end</v-button>
        </template>
      </v-popover>
      <v-popover
        title="Title"
        content="Right Bottom prompts info"
        placement="right-end"
      >
        <template #reference>
          <v-button>right-end</v-button>
        </template>
      </v-popover>
    </div>
    <div class="row center">
      <v-popover
        title="Title"
        content="Bottom Left prompts info"
        placement="bottom-start"
      >
        <template #reference> <v-button>bottom-start</v-button></template>
      </v-popover>
      <v-popover
        title="Title"
        content="Bottom Center prompts info"
        placement="bottom"
      >
        <template #reference> <v-button>bottom</v-button></template>
      </v-popover>
      <v-popover
        title="Title"
        content="Bottom Right prompts info"
        placement="bottom-end"
      >
        <template #reference>
          <v-button>bottom-end</v-button>
        </template>
      </v-popover>
    </div>
  </div>
</template>

<style scoped>
.popover-base-box {
  width: 600px;
}

.popover-base-box .row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.popover-base-box .center {
  justify-content: center;
}
</style>

<script setup lang="ts">
import { VButton, VPopover } from '@veyra-ui/theme-soft-relief'
</script>
