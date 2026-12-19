import { type App, FuzzySuggestModal, Notice } from 'obsidian';
import quickGuideContent from '../../../Docs/For_AI/AI_GUIDE_QUICK.md';
import fullGuideContent from '../../../Docs/For_AI/AI_GUIDE_FULL.md';

export type AiGuideKind = 'quick' | 'full';

export interface AiGuideOption {
	kind: AiGuideKind;
	label: string;
	description: string;
	content: string;
}

export const AI_GUIDE_OPTIONS: AiGuideOption[] = [
	{
		kind: 'quick',
		label: 'Quick Guide (Basic & Cloze)',
		description: 'Short, token-light prompt covering frontmatter, Basic, and Cloze cards.',
		content: quickGuideContent,
	},
	{
		kind: 'full',
		label: 'Full Guide (All Card Types)',
		description: 'Complete spec covering Basic, Reversible, Typed, Cloze, Custom models, tags, and self-checks.',
		content: fullGuideContent,
	},
];

export function getAiGuideOption(kind: AiGuideKind): AiGuideOption {
	const option = AI_GUIDE_OPTIONS.find((item) => item.kind === kind);
	return option ?? AI_GUIDE_OPTIONS[0];
}

export async function copyAiGuide(kind: AiGuideKind): Promise<void> {
	const option = getAiGuideOption(kind);
	try {
		await navigator.clipboard.writeText(option.content);
		new Notice(`Copied AI ${option.kind === 'quick' ? 'Quick' : 'Full'} Guide to clipboard.`);
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error);
		new Notice(`Failed to copy AI guide: ${message}`, 6000);
	}
}

class AiGuidePickerModal extends FuzzySuggestModal<AiGuideOption> {
	constructor(app: App) {
		super(app);
		this.setPlaceholder('Choose an AI authoring guide to copy...');
	}

	getItems(): AiGuideOption[] {
		return AI_GUIDE_OPTIONS;
	}

	getItemText(item: AiGuideOption): string {
		return `${item.label} — ${item.description}`;
	}

	onChooseItem(item: AiGuideOption): void {
		void copyAiGuide(item.kind);
	}
}

export function openAiGuidePicker(app: App): void {
	new AiGuidePickerModal(app).open();
}
