<!--
@component
Where a step-by-step form is: a numbered circle per step on a line, the ones done ticked and the
current one marked. It only shows; moving between steps is the form's own Back and Next. From sm up
each name sits under its circle; a phone shows only the current one, below the circles.
-->
<script lang="ts">
	import clsx from 'clsx';

	interface Prop {
		/** Each step's name, in order. */
		steps: string[];
		/** The index of the step shown. */
		current: number;
	}
	let { steps, current }: Prop = $props();
</script>

<div>
	<ol class="flex items-start">
		{#each steps as label, i (label)}
			{@const done = i < current}
			{@const here = i === current}
			<li
				class="relative flex flex-1 flex-col items-center"
				aria-current={here ? 'step' : undefined}
			>
				{#if i > 0}
					<!-- The line from the step before, behind both circles. -->
					<span
						class={clsx(
							'absolute top-[13px] right-1/2 h-0.5 w-full',
							i <= current
								? 'bg-secondary-600 dark:bg-secondary-500'
								: 'bg-primary-300 dark:bg-primary-600'
						)}
						aria-hidden="true"
					></span>
				{/if}
				<span
					class={clsx(
						'relative z-10 flex size-7 items-center justify-center rounded-full border-2 text-xs tabular-nums',
						done
							? 'border-secondary-600 bg-secondary-600 dark:border-secondary-500 dark:bg-secondary-500 text-white dark:text-black'
							: here
								? 'border-secondary-600 bg-secondary-200 dark:border-secondary-400 dark:bg-secondary-800 text-secondary-900 dark:text-secondary-100 font-semibold'
								: 'border-primary-300 bg-primary-50 dark:border-primary-600 dark:bg-primary-900 text-primary-400 dark:text-primary-500'
					)}
					aria-hidden="true"
				>
					{#if done}
						<svg
							viewBox="0 0 16 16"
							class="size-3.5"
							fill="none"
							stroke="currentColor"
							stroke-width="2.5"
						>
							<path d="M3 8.5l3.5 3.5L13 4.5" stroke-linecap="round" stroke-linejoin="round" />
						</svg>
					{:else}
						{i + 1}
					{/if}
				</span>
				<span
					class={clsx(
						'mt-1.5 hidden px-1 text-center text-xs leading-tight sm:block',
						done
							? 'text-primary-700 dark:text-primary-300'
							: here
								? 'font-semibold text-black dark:text-white'
								: 'text-primary-400 dark:text-primary-500'
					)}
				>
					{label}
				</span>
				<span class="sr-only sm:hidden">{label}</span>
			</li>
		{/each}
	</ol>
	<p
		class="mt-2 text-center text-sm font-semibold text-black sm:hidden dark:text-white"
		aria-hidden="true"
	>
		{steps[current]}
	</p>
</div>
