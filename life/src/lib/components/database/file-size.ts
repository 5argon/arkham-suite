const unit = (name: string, digits: number) =>
	new Intl.NumberFormat(undefined, {
		style: 'unit',
		unit: name,
		maximumFractionDigits: digits
	});

/** A file's size in the units a file browser shows: "842 kB", "1.2 MB". */
export function fileSize(bytes: number): string {
	if (bytes < 1000) return unit('byte', 0).format(bytes);
	if (bytes < 999_500) return unit('kilobyte', 0).format(bytes / 1000);
	return unit('megabyte', 1).format(bytes / 1_000_000);
}
