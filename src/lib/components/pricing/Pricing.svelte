<script>
  import { onMount } from 'svelte';

  import FlexContainer from '$lib/components/common/FlexContainer.svelte';
  import Button from '$lib/components/common/Button.svelte';
  import PlanComparisonTable from './PlanComparisonTable.svelte';
  import CATALOGS from 'virtual:plans';

  export let product;

  let catalog = null;
  let failed = false;

  async function load() {
    failed = false;
    try {
      catalog = CATALOGS.find((c) => c.product === product) || {};
    } catch {
      failed = true;
    }
  }

  onMount(load);
</script>

<FlexContainer id="pricing" column align_items="center" bgColor="var(--landing-outer-bg-color)" color="var(--text-color)" gap="3rem">
  <FlexContainer justify_content="center" textCentered>
    <h1 class="no-margin"><small><slot name="heading">Simple and Transparent Business Model.</slot></small></h1>
  </FlexContainer>
  <FlexContainer column bgColor="var(--new-layer-color)" color="var(--text-color)" padding="1rem" gap="0.5rem 2rem" rounded border>
    {#if failed}
      <div role="alert">
        <FlexContainer align_items="center" justify_content="space-between" gap="0.75rem">
          <span>Prices could not be loaded.</span>
          <Button type="button" xsmall rounded basic padding="0px 1rem" on:click={load}>Try again</Button>
        </FlexContainer>
      </div>
    {:else if !catalog}
      <p role="status">Loading prices…</p>
    {:else}
      <PlanComparisonTable {catalog} on:choose />
    {/if}
  </FlexContainer>
</FlexContainer>
