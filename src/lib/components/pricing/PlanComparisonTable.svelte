<script>
  import FlexContainer from '$lib/components/common/FlexContainer.svelte';
  import GridContainer from '$lib/components/common/GridContainer.svelte';
  import Radio from '$lib/components/common/Radio.svelte';
  import Section from '$lib/components/common/Section.svelte';
  import CheckCircleIcon from '$lib/components/materialIcons/CheckCircleIcon.svelte';
  import DoNotDisturbIcon from '$lib/components/materialIcons/DoNotDisturbIcon.svelte';
  import AnnouncementIcon from '$lib/components/materialIcons/AnnouncementIcon.svelte';
  import PlanValue from './PlanValue.svelte';
  import PlanSummary from './PlanSummary.svelte';
  import PlanActions from './PlanActions.svelte';

  import { day, gridCell, gridValue } from '$lib/modules/billing/format.js';
  import { planGrid, groupedRows, previewCell, planChanges } from '$lib/modules/billing/catalog.js';
  import { slugify } from '$lib/modules/util';

  export let catalog;
  export let interval = 'year';
  export let ctaLabel = 'Get started';
  export let freeLabel = 'Start free';

  const BILLING_OPTIONS = [
    { label: 'Monthly', value: 'month' },
    { label: 'Yearly', value: 'year' }
  ];

  $: grid = planGrid(catalog);
  /** Common features are rows like any other, in feature_names order, checked
   *  in every column. */
  $: groups = groupedRows(catalog);

  /** The column the table highlights: the first paid plan. */
  $: recommended = grid.cards.find((c) => c.kind === 'paid')?.plan ?? null;

  /**
   * The plan the mobile card shows. Opens on the plan with a beta or trial,
   * else the first paid one, since Free is rarely what a visitor came to read.
   */
  let selected = null;
  $: if (!grid.cards.some((c) => c.plan === selected)) {
    selected = (grid.cards.find((c) => grid.previewFor[c.plan]) ?? grid.cards.find((c) => c.kind === 'paid') ?? grid.cards[0])?.plan ?? null;
  }
  $: card = grid.cards.find((c) => c.plan === selected) ?? null;
  $: preview = card ? grid.previewFor[card.plan] : null;
  /** Whether the card shows any beta or trial values, which the note explains. */
  $: differs = Boolean(preview) && groups.some((g) => g.rows.some((row) => previewCell(preview, card, row)));
</script>

<!-- The id carries the product so several tables can share a page (Pricing with GET /plans). -->
<Section column aria-labelledby="compare-{catalog.product}">
  <GridContainer width="100%" template_columns="1fr auto" align_items="center" margin="0 0 1.25rem 0" gap="1rem">
    <h2 id="compare-{catalog.product}">{catalog?.display_name ?? 'Compare'} plans</h2>
    {#if !grid.pureBeta}
      <Radio width="150px" name={`${slugify(`${catalog.product}-interval`)}`} options={BILLING_OPTIONS} bind:selected={interval} xs aria-label="Billing interval" />
    {/if}
  </GridContainer>

  {#if !catalog.paid_plans_open}
    <p class="gate">
      Paid plans are not open yet{catalog.paid_plans_open_at ? `, they open on ${day(catalog.paid_plans_open_at)}` : ''}.
      {#if grid.betaOpen}
        Until then the beta is the way in.
      {/if}
    </p>
  {/if}

  <FlexContainer nomobile column width="100%">
    <div class="scroller">
      <table>
        <caption class="sr-only">Plans, prices and what each one includes</caption>
        <thead>
          <tr>
            <th scope="col" class="corner"><span class="sr-only">Feature</span></th>
            {#each grid.cards as c (c.plan)}
              <th scope="col" class:recommended={c.plan === recommended}><PlanSummary card={c} {grid} {interval} /></th>
            {/each}
          </tr>
          <!-- The buttons get a row of their own, so they line up across plans
               however much each plan says above them. -->
          <tr>
            <td class="corner" />
            {#each grid.cards as c (c.plan)}
              <td class:recommended={c.plan === recommended}><PlanActions product={catalog.product} card={c} {grid} {interval} {ctaLabel} {freeLabel} /></td>
            {/each}
          </tr>
        </thead>

        <!-- One tbody per group. The heading sits in the first column with an
             empty cell per plan, not a colspan: a cell spanning the row would
             break the highlighted column's background. -->
        {#each groups as g (g.label ?? '')}
          <tbody>
            {#if g.label}
              <tr>
                <th scope="rowgroup" class="group">{g.label}</th>
                {#each grid.cards as c (c.plan)}
                  <td class:recommended={c.plan === recommended} />
                {/each}
              </tr>
            {/if}
            {#each g.rows as row (row.key)}
              <tr>
                <th scope="row">{row.label}</th>
                {#each grid.cards as c (c.plan)}
                  {@const cell = gridCell(gridValue(c, row.key, row.kind), row.format)}
                  {@const p = grid.previewFor[c.plan]}
                  {@const during = previewCell(p, c, row)}
                  {@const lowered = during && row.format === 'capacity' && !planChanges(c, p.card, [row])[0]?.up}
                  <!-- A limit the beta or trial lowers is struck, so the smaller one reads as what applies now. -->
                  <td class:off={!cell.on} class:recommended={c.plan === recommended}>
                    <!-- Icons where the row and column headers already say what the cell is; numbers stay text. -->
                    {#if !cell.on}
                      <span class="icon" aria-hidden="true"><DoNotDisturbIcon dimension="20px" disabled /></span>
                      <span class="sr-only">Not included</span>
                    {:else if row.format !== 'capacity'}
                      <span class="icon" aria-hidden="true"><CheckCircleIcon dimension="20px" color="var(--positive-color)" /></span>
                      <span class="sr-only">Included</span>
                    {:else if lowered}
                      <s>{cell.text}</s>
                    {:else}
                      {cell.text}
                    {/if}
                    {#if during}
                      <span class="during">{p.kind === 'beta' ? 'Beta' : 'Trial'}: {during.text}</span>
                    {/if}
                  </td>
                {/each}
              </tr>
            {/each}
          </tbody>
        {/each}
      </table>
    </div>
  </FlexContainer>

  <!-- One plan as a card, like PlanPicker without the comparison. `sm`, `beta`,
       `no-margin` and `full-row` are the app's global utilities. -->
  {#if card}
    <FlexContainer onlymobile column width="100%" gap="0.75rem">
      {#if grid.cards.length > 1}
        <Radio
          height="auto"
          width="auto"
          padding="0.3rem 0.5rem"
          wrap
          name={`${slugify(`${catalog.product}-plans`)}`}
          options={grid.cards.map((c) => ({ label: c.display_name, value: c.plan }))}
          bind:selected
          aria-label="Plan shown"
        />
      {/if}

      <FlexContainer column bgColor="var(--new-layer-color)" rounded border padding="0.5rem" gap="0.5rem">
        <FlexContainer column padding="0 0.5rem">
          <PlanSummary {card} {grid} {interval} />
        </FlexContainer>

        <!-- One bubble per feature group, a divider between features. Each
             feature is named, so it reads as the list of what the plan gives. -->
        {#each groups as g (g.label ?? '')}
          <GridContainer template_columns="1fr" bgColor="var(--new-layer-color)" padding="0.5rem" gap="0.5rem" rounded>
            {#if g.label}<h6 class="no-margin full-row">{g.label}</h6>{/if}
            {#each g.rows as row, i (row.key)}
              {#if i > 0}<hr class="divider full-row" />{/if}
              <FlexContainer column gap="0.1rem">
                <PlanValue
                  cell={gridCell(gridValue(card, row.key, row.kind), row.format)}
                  format={row.format}
                  label={row.label}
                  mode="named"
                  preview={previewCell(preview, card, row)}
                  previewKind={preview?.kind ?? 'beta'}
                />
              </FlexContainer>
            {/each}
          </GridContainer>
        {/each}

        <!-- Same colour as the beta or trial values it explains. -->
        {#if differs}
          <GridContainer template_columns="18px auto" align_items="center" gap="0.5rem" padding="0 0.5rem">
            <AnnouncementIcon color="var(--beta-color)" dimension="18px" />
            <span class="note">Some limits differ during the {preview.kind}. They are shown in this colour.</span>
          </GridContainer>
        {/if}
      </FlexContainer>

      <PlanActions product={catalog.product} {card} {grid} {interval} {ctaLabel} {freeLabel} />
    </FlexContainer>
  {/if}
</Section>

<style>
  h2 {
    margin: 0;
    font-size: 1.5rem;
    font-weight: 620;
    letter-spacing: -0.02em;
  }

  .gate {
    margin: 0 0 1.25rem;
    max-width: 62ch;
    border-left: 3px solid var(--warning-color);
    padding-left: 0.75rem;
  }

  /* Wide screens with many plans scroll rather than squeeze. Full width
     whatever its container's alignment. */
  .scroller {
    overflow-x: auto;
    width: 100%;
  }

  table {
    width: 100%;
    /* Separate, not collapse: cells ignore border-radius in collapsed mode. */
    border-collapse: separate;
    border-spacing: 0;
    min-width: 44rem;
    /* Column widths come from the first row and ignore content, so every plan
       column is the same width. */
    table-layout: fixed;
  }

  /* Plan cells are padded on both sides, so the highlighted column's content
     does not touch the edge of its background. */
  thead th {
    vertical-align: top;
    text-align: left;
    padding: 0.75rem 0.75rem 0;
    font-weight: 400;
  }
  thead th.corner {
    width: 30%;
  }

  /* The button row closes the header. */
  thead td {
    vertical-align: top;
    padding: 0.75rem 0.75rem 1.25rem;
  }

  /* The recommended plan's column, rounded at its top and bottom cells. */
  .recommended {
    background: var(--new-layer-color);
  }
  thead tr:first-child th.recommended {
    border-radius: 0.5rem 0.5rem 0 0;
  }
  tbody:last-of-type tr:last-child td.recommended {
    border-radius: 0 0 0.5rem 0.5rem;
  }
  /* 0.5rem more room at the bottom of the column. On the whole last row, not
     just that cell, so the row's values stay level with each other. */
  tbody:last-of-type tr:last-child > * {
    padding-bottom: calc(0.55rem + 0.5rem);
  }

  /* Icons take their colour from `disabled` / `color`. */
  .icon {
    display: inline-block;
    line-height: 0;
    vertical-align: middle;
  }

  /* Feature names wrap inside their fixed column. */
  tbody th {
    text-align: left;
    font-weight: 400;
    color: var(--disabled-color);
    padding: 0.55rem 1.5rem 0.55rem 0;
    border-bottom: 1px solid var(--border-color);
  }
  tbody th.group {
    padding-top: 1.25rem;
    font-size: 0.8125rem;
    font-weight: 600;
    color: currentColor;
  }

  tbody td {
    padding: 0.55rem 0.75rem;
    border-bottom: 1px solid var(--border-color);
    font-variant-numeric: tabular-nums;
  }
  tbody td.off,
  tbody td s {
    color: var(--disabled-color);
  }
  /* Lines only between features: none under a group's last one. */
  tbody tr:last-child th,
  tbody tr:last-child td {
    border-bottom: none;
  }

  /* Same colour as the $0 above and PlanPicker's preview values. */
  .during {
    display: block;
    font-size: 0.8125rem;
    color: var(--beta-color);
  }

  /* The card, as in PlanPicker. */
  .divider {
    width: 100%;
    margin: 0;
    border: 0;
    border-top: 0.5px solid var(--new-layer-x3-color);
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }
</style>
