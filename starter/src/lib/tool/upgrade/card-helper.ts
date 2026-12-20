import type { Card } from '@5argon/arkham-kohaku';
import { CardClass } from '@5argon/arkham-kohaku';

export function convertCardClass(card: Card): {
	class1: CardClass;
	class2: CardClass | null;
	class3: CardClass | null;
} {
	if (!card.cardClass) {
		return { class1: CardClass.Neutral, class2: null, class3: null };
	}

	return {
		class1: card.cardClass.class1,
		class2: card.cardClass.class2 ?? null,
		class3: card.cardClass.class3 ?? null
	};
}

export function getProductDisplayName(card: Card): string {
	// Only the product's code for now.
	return card.product.toString();
}
