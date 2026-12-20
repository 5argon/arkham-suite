import { error } from '@sveltejs/kit';
import { tagTopics, type TopicId } from '@5argon/arkham-tags';

import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params, parent }) => {
	if (!(params.topic in tagTopics)) error(404);
	const topic = params.topic as TopicId;
	const { texts } = await parent();
	return { topic, backName: texts.topics[topic].name };
};
