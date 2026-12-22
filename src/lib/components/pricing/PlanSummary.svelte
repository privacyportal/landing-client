<script>
  import { money, bpsPercent } from '$lib/modules/billing/format.js';
  import { headlinePrice, fromPrice } from '$lib/modules/billing/catalog.js';

  /**
   * One plan's name and price. The table header and the mobile card both use
   * it, so the two cannot show different prices.
   */
  export let card;
  export let grid;
  export let interval;

  $: monthly = headlinePrice(card, 'month');
  $: shown = headlinePrice(card, interval);
  $: beta = grid.previewFor[card.plan]?.kind === 'beta';
  $: after = beta ? fromPrice(card) : null;
</script>

<span class="name">
  {card.display_name}
  {#if beta}<small class="beta">(beta)</small>{/if}
</span>

{#if card.kind !== 'paid'}
  <span class="price"><strong>Free</strong></span>
{:else if beta}
  <!-- As in PlanPicker: the toggle does not apply during the beta, so the
       lowest price after it, struck, then $0. "(yearly)" when that is the
       yearly one, so it never hides an annual charge. -->
  {#if after}
    <span class="price"><s>{money(after.monthly)} per month{after.from || after.billedYearly ? ' (yearly)' : ''}</s></span>
  {/if}
  <span class="price beta"><strong>{money(0)}</strong> per month</span>
{:else if !shown}
  <span class="price">Not sold {interval === 'year' ? 'yearly' : 'monthly'}</span>
{:else}
  <!-- Only the chosen interval. Yearly strikes the monthly price, then shows
       what yearly works out to per month, then the yearly charge. -->
  {#if interval === 'year' && monthly && monthly.monthly > shown.monthly}
    <span class="price"><s>{money(monthly.monthly)} per month</s></span>
  {/if}
  <span class="price">
    {#if shown.list}<s>{money(shown.list)}</s>{/if}
    <strong>{money(shown.monthly)}</strong> per month
  </span>
  {#if interval === 'year'}
    <span class="equiv">Billed {money(shown.billed)} yearly{shown.save ? `, save ${shown.save}%` : ''}</span>
  {/if}

  {#if card.discount_bps?.[interval]}
    <span class="offer">{bpsPercent(card.discount_bps[interval])} off</span>
  {/if}
{/if}

<style>
  .name {
    display: block;
    font-size: 1.0625rem;
    font-weight: 620;
    letter-spacing: -0.01em;
  }

  .price {
    display: block;
    margin-top: 0.35rem;
    font-variant-numeric: tabular-nums;
  }
  .price s,
  .equiv {
    color: var(--disabled-color);
  }
  .price strong {
    font-weight: 600;
  }
  .price s {
    margin-right: 0.3rem;
  }
  .equiv {
    display: block;
    font-size: 0.875rem;
  }

  .offer {
    display: inline-block;
    margin-top: 0.5rem;
    padding: 0.1rem 0.4rem;
    border: 1px solid var(--info-color);
    border-radius: 3px;
    color: var(--info-color);
    font-size: 0.8125rem;
    font-weight: 560;
  }
</style>
