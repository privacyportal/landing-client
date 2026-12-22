<script>
  import { onMount } from 'svelte';

  export let label = undefined;
  export let type = 'button';
  export let disabled = undefined;
  export let enabledStyle = undefined;
  export let mobile = undefined;
  export let noMobile = undefined;
  export let ascolumn = undefined;
  export let flexgrow = undefined;
  export let blendin = undefined;
  export let basic = undefined;
  export let primary = undefined;
  export let positive = undefined;
  export let danger = undefined;
  export let dark = undefined;
  export let border = undefined;
  export let element = undefined;
  export let focus = undefined;
  export let rounded = undefined;
  export let selected = undefined;
  export let light = undefined;
  export let strong = undefined;
  export let strongSelect = undefined;
  export let xsmall = undefined;
  export let nohover = undefined;
  export let margin = 'inherit';
  export let padding = 'auto';
  export let height = '35px';
  export let width = 'auto';
  export let align_items = 'center';
  export let gap = '0.5rem';
  /**
   * Renders a link instead of a button, for anything that goes to another page:
   * it opens in a new tab, can be copied, works before JavaScript loads and
   * reads as a link. A disabled one stays a button, since a link cannot be
   * disabled.
   */
  export let href = undefined;

  $: link = Boolean(href) && !disabled;

  onMount(() => {
    if (focus) element.focus();
  });
</script>

<svelte:element
  this={link ? 'a' : 'button'}
  href={link ? href : undefined}
  on:click
  bind:this={element}
  class="btn unselectable"
  style:--align-items={align_items}
  style:--width={width}
  style:--height={height}
  style:--padding={padding}
  style:--margin={margin}
  style:--gap={gap}
  type={link ? undefined : type}
  disabled={link ? undefined : disabled}
  class:enabled-style={enabledStyle}
  class:strong-select={strongSelect}
  class:rounded
  class:selected
  class:flexgrow
  class:ascolumn
  class:blendin
  class:dark
  class:danger
  class:primary
  class:positive
  class:basic
  class:light
  class:border
  class:strong
  class:mobile
  class:no-mobile={noMobile}
  class:xsmall
  class:nohover
  aria-label={label}
>
  <slot />
</svelte:element>

<style>
  .btn {
    display: inline-flex;
    align-items: var(--align-items);
    justify-content: center;
    gap: var(--gap);
    cursor: pointer;
    border-style: none;
    /* For the <a>: buttons already size this way and have no underline. */
    box-sizing: border-box;
    text-decoration: none;
    width: var(--width);
    min-height: var(--height);
    --color: var(--text-color);
    --bg-color: var(--base-color);
    --hover-brightness: 90%;
    --selection-brightness: 80%;
    background-color: var(--bg-color);
    border-color: var(--border-color);
    color: var(--color);
    margin: var(--margin);
    padding: var(--padding);
  }

  .btn.strong {
    font-weight: 600;
    font-size: 0.9rem;
  }

  .btn.rounded {
    border-radius: 6px;
  }

  .btn.border {
    border-width: 2px;
    border-style: solid;
  }

  .btn.ascolumn {
    --padding: 0.7rem !important;
    flex-direction: column;
    gap: 0rem;
  }

  .btn.ascolumn {
    border-color: var(--bg-color);
    border-top-width: 0px;
    border-right-width: 0px;
    border-bottom-width: 0px;
    border-left-width: 0.3rem;
  }

  .btn.xsmall {
    font-size: x-small;
  }

  .btn.flexgrow {
    flex-grow: 1;
    flex-basis: 0;
  }

  .btn.selected {
    border-color: var(--primary-color);
    filter: brightness(var(--selection-brightness));
    transition-duration: 0.4s;
    cursor: auto;
  }

  .btn.selected.strong-select {
    font-weight: 600;
  }

  .btn:not(.selected):not(.nohover):not(:disabled):hover {
    filter: brightness(var(--hover-brightness));
    transition-duration: 0.2s;
  }

  .btn.blendin {
    --bg-color: auto;
    --color: auto;
    --selection-brightness: 130%;
    --hover-brightness: 125%;
  }

  .btn.blendin.selected {
    filter: none;
    background-color: rgba(0, 0, 0, 0.1) !important;
    transition-duration: 0.2s;
    cursor: auto;
  }

  .btn.blendin:not(.selected):not(.nohover):not(:disabled):hover {
    background-color: rgba(0, 0, 0, 0.05);
    transition-duration: 0.2s;
  }

  .btn.primary:not(.light) {
    --bg-color: var(--primary-color);
    --color: var(--text-light-opaque-color);
    --selection-brightness: 130%;
    --hover-brightness: 125%;
  }

  .btn.primary.light {
    --border-color: var(--primary-color);
  }

  .btn.positive:not(.light) {
    --bg-color: var(--positive-color);
    --color: var(--text-light-opaque-color);
    --selection-brightness: 130%;
    --hover-brightness: 125%;
  }

  .btn.positive.light {
    --border-color: var(--positive-color);
  }

  .btn.basic {
    --bg-color: var(--basic-color);
    --color: var(--text-light-opaque-color);
    --selection-brightness: 125%;
    --hover-brightness: 110%;
  }

  .btn.dark {
    --bg-color: #333;
    --color: var(--text-light-opaque-color);
    --selection-brightness: 125%;
    --hover-brightness: 110%;
  }

  .btn.danger:not(.light) {
    --bg-color: var(--danger-color);
    --color: var(--text-light-opaque-color);
    --selection-brightness: 130%;
    --hover-brightness: 120%;
  }

  .btn.danger.light {
    --color: var(--danger-color);
    --border-color: var(--danger-color);
  }

  .btn:disabled {
    --hover-brightness: 100%;
    cursor: default;
  }

  .btn:not(.selected):not(.enabled-style):disabled {
    color: var(--disabled-color);
    border-color: var(--disabled-color);
  }

  .btn:focus {
    outline-color: var(--primary-color) !important;
  }

  @media screen and (max-width: 979px) {
    .mobile {
      display: inline-flex !important;
    }
  }
</style>
