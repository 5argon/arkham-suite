import type { Row } from '$lib/tool/upgrade/interface';

export function rowMoveDown(rows: Row[], index: number): Row[] {
	return rowMove(rows, index, 1);
}

export function rowMoveUp(rows: Row[], index: number): Row[] {
	return rowMove(rows, index, -1);
}

export function rowMoveFromTo(rows: Row[], fromIndex: number, toIndex: number): Row[] {
	return rowMove(rows, fromIndex, toIndex - fromIndex);
}

function rowMove(rows: Row[], index: number, moveBy: number): Row[] {
	index = Math.max(0, Math.min(rows.length - 1, index));
	const removed = rows.splice(index, 1);
	const target = Math.max(0, index + moveBy);
	rows.splice(target, 0, removed[0]);
	const final = [...rows];
	return final;
}

export function oneSideMoveDown(rows: Row[], index: number, right: boolean): Row[] {
	return oneSideMove(rows, index, right, 1);
}

export function oneSideMoveUp(rows: Row[], index: number, right: boolean): Row[] {
	return oneSideMove(rows, index, right, -1);
}

/**
 * Unlike row move, this goes over the divider to the next 2 sided row.
 */
function oneSideMove(rows: Row[], index: number, right: boolean, moveBy: number): Row[] {
	index = Math.max(0, Math.min(rows.length - 1, index));
	let target: number = index;
	let i = index + moveBy;
	while (i >= 0 && i < rows.length) {
		const r = rows[i];
		if (!r.divider) {
			target = i;
			break;
		}
		i += moveBy;
	}
	target = Math.max(0, target);
	if (right) {
		const a = rows[target].right;
		rows[target].right = rows[index].right;
		rows[index].right = a;
	} else {
		const a = rows[target].left;
		rows[target].left = rows[index].left;
		rows[index].left = a;
	}
	const final = [...rows];
	return final;
}

function addRow(rows: Row[], add: string, right: boolean): Row[] {
	const newRow = createRow(false);
	if (right) {
		newRow.right = add;
	} else {
		newRow.left = add;
	}
	return [...rows, newRow];
}

/**
 * Puts a card in the first row with that side empty, or in a new row at the end. A placeholder
 * ('p') is not empty.
 */
export function addCardToList(rows: Row[], card: string, right: boolean): Row[] {
	const foundIndex = rows.findIndex((row) => {
		if (row.divider) {
			return false;
		}
		// Protobuf turns null into an empty string.
		const targetValue = right ? row.right : row.left;
		return targetValue === null || targetValue === '';
	});

	if (foundIndex !== -1) {
		const newRows = [...rows];
		const updatedRow = { ...newRows[foundIndex] };
		if (right) {
			updatedRow.right = card;
		} else {
			updatedRow.left = card;
		}
		newRows[foundIndex] = updatedRow;
		return newRows;
	}

	return addRow(rows, card, right);
}

export function customizationCycle(row: Row, choiceLength: number): Row {
	// Changed in place, since a new row object makes the list animation bounce.
	if (!row.custom) {
		row.custom = true;
		row.customizationChoice = 0;
		return row;
	} else {
		const currentChoice = row.customizationChoice;
		if (currentChoice + 1 >= choiceLength) {
			row.custom = false;
			row.customizationChoice = 0;
			return row;
		} else {
			row.customizationChoice = currentChoice + 1;
			return row;
		}
	}
}

export function createRow(divider: boolean): Row {
	return {
		carryoverXp: 0,
		divider: divider,
		dividerText: '',
		dividerXpCumulativeUnlock: false,
		left: null,
		mark: '',
		right: null,
		xp: 0,
		xpUnlock: false,
		custom: false,
		customizationChoice: 0
	};
}
