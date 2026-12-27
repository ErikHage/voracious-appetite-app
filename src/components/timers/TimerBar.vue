<template>
  <!-- On every page, under the toolbar while the page scrolls. It also runs
       the timers, shown or not: the clock, the chime and the screen kept
       awake -->
  <div v-if="hasTimers && !shownInCookMode" class="timer-bar">
    <TimerList/>
  </div>
</template>

<script>
import {mapActions, mapState} from "pinia";
import TimerList from "@/components/timers/TimerList.vue";
import {useTimersStore} from "@/store/timers";
import {createChime} from "@/utils/chime";
import {createWakeLock} from "@/utils/wake-lock";

export default {
  name: "TimerBar",

  components: {
    TimerList,
  },

  computed: {
    ...mapState(useTimersStore, ['timers', 'isAnyRinging', 'shownInCookMode']),

    hasTimers() {
      return this.timers.length > 0;
    },
  },

  methods: {
    ...mapActions(useTimersStore, ['tick']),

    // The press that starts a timer is one too, so the sound is ready. After
    // a reload, it is the first press on the page
    unlockChime() {
      this.chime.unlock();
    },

    run() {
      // Often enough that no second is skipped
      this.clock = setInterval(this.tick, 250);
      this.wakeLock.start();
    },

    halt() {
      clearInterval(this.clock);
      this.wakeLock.stop();
    },
  },

  watch: {
    hasTimers(has) {
      if (has) {
        this.run();
      } else {
        this.halt();
      }
    },

    isAnyRinging(isRinging) {
      if (isRinging) {
        this.chime.start();
      } else {
        this.chime.stop();
      }
    },
  },

  created() {
    this.chime = createChime();
    this.wakeLock = createWakeLock();
    // On `window`, and before anything on the page can stop them
    window.addEventListener('click', this.unlockChime, true);
    window.addEventListener('keydown', this.unlockChime, true);
    // Kept over a reload
    if (this.hasTimers) {
      this.run();
    }
    if (this.isAnyRinging) {
      this.chime.start();
    }
  },

  beforeUnmount() {
    window.removeEventListener('click', this.unlockChime, true);
    window.removeEventListener('keydown', this.unlockChime, true);
    this.halt();
    this.chime.stop();
  },
}
</script>

<style scoped>
.timer-bar {
  position: sticky;
  z-index: 5;
  top: var(--v-layout-top, 0);
  /* Many timers scroll, rather than cover a phone's page */
  max-height: 40vh;
  overflow-y: auto;
  padding: 8px 12px;
  background: rgb(var(--v-theme-background));
}
</style>
