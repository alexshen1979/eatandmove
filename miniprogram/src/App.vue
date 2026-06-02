<script setup lang="ts">
import { onLaunch } from '@dcloudio/uni-app';
import { useUserStore } from './utils/user';

onLaunch(() => {
  const store = useUserStore();
  store.bootstrap();
});
</script>

<style lang="scss">
@import "./styles.scss";
</style>
