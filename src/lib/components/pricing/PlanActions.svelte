<script>
  import { APP_ENDPOINT } from '$lib/modules/constants';

  import FlexContainer from '$lib/components/common/FlexContainer.svelte';
  import Button from '$lib/components/common/Button.svelte';

  import { day } from '$lib/modules/billing/format.js';

  /**
   * One plan's buttons. The table and the mobile card both use it. Each is a
   * link to the app's billing page carrying the choice, so the page can open on
   * it; signing up or in on the way is the app's job.
   */
  export let product;
  export let card;
  export let grid;
  export let interval;
  export let ctaLabel = 'Get started';
  export let freeLabel = 'Start free';

  $: preview = grid.previewFor[card.plan];
  $: text = preview ? previewText(preview) : null;
  $: button = cta(card, grid.betaOpen, ctaLabel, freeLabel);

  /** `?plan=pro&interval=year` */
  function hrefFor(product, plan, interval) {
    const query = new URLSearchParams({ plan, interval });
    return `${APP_ENDPOINT}/billing/${encodeURIComponent(product)}?${query}`;
  }

  /**
   * The plan's own button, or null. A paid plan closed while the beta runs gets
   * none, as in PlanPicker: the note above says why, and the beta is the way in.
   */
  function cta(card, betaOpen, ctaLabel, freeLabel) {
    if (card.available === false) return betaOpen ? null : { label: 'Not available yet', disabled: true };
    return { label: card.kind === 'free' ? freeLabel : ctaLabel };
  }

  /** No hint when there is nothing true to say: "no end date yet" reads like a warning. */
  function previewText(preview) {
    if (preview.kind === 'beta') {
      return { button: 'Join the beta', hint: preview.ends_at ? `Free until ${day(preview.ends_at)}` : null };
    }
    return { button: preview.days ? `Try ${preview.days} days free` : 'Try free', hint: 'No card needed' };
  }
</script>

<FlexContainer column gap="0.4rem">
  {#if preview}
    <!-- The hint sits inside the button, as in PlanPicker. -->
    <Button href={hrefFor(product, card.plan, interval)} rounded width="100%" height={text.hint ? 'auto' : '35px'} primary>
      <FlexContainer column align_items="center" padding="0.2rem 0px" gap="0.1rem">
        <span>{text.button}</span>
        {#if text.hint}<span class="xs">{text.hint}</span>{/if}
      </FlexContainer>
    </Button>
  {/if}
  {#if button}
    <!-- A disabled one renders as a button: a link cannot be disabled. -->
    <Button href={hrefFor(product, card.plan, interval)} rounded width="100%" height="35px" primary={!preview} basic={Boolean(preview)} disabled={button.disabled}>
      {button.label}
    </Button>
  {/if}
</FlexContainer>
