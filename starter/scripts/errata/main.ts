import { mount } from 'svelte';

import ErrataPreview from '$lib/errata/ErrataPreview.svelte';

const scale = Number(new URLSearchParams(location.search).get('scale') ?? 0.5);
mount(ErrataPreview, { target: document.body, props: { scale } });
