import * as vscode from 'vscode';

interface TagDefinition {
	id: string;
	tag: string;
	label?: string;
}

let registeredCommands: vscode.Disposable[] = [];

export function activate(context: vscode.ExtensionContext) {
	// Register commands based on settings
	registerTagCommands(context);

	// Watch for settings changes
	context.subscriptions.push(
		vscode.workspace.onDidChangeConfiguration(e => {
			if (e.affectsConfiguration('jupytag.tags')) {
				// Dispose old commands
				registeredCommands.forEach(cmd => cmd.dispose());
				registeredCommands = [];

				// Re-register with new settings
				registerTagCommands(context);
			}
		})
	);
}

function registerTagCommands(context: vscode.ExtensionContext) {
	const config = vscode.workspace.getConfiguration('jupytag');
	const tagsConfig: (string | TagDefinition)[] = config.get('tags', []);

	// Normalize tags to TagDefinition format
	const tags: TagDefinition[] = tagsConfig.map(tag => {
		if (typeof tag === 'string') {
			// Simple string format
			return {
				id: normalizeId(tag),
				tag: tag,
				label: `Add '${tag}' tag`
			};
		} else {
			// Object format (for backward compatibility)
			return tag;
		}
	});

	tags.forEach(tagDef => {
		const commandId = `jupytag.add.${tagDef.id}`;
		const commandTitle = tagDef.label || `Add '${tagDef.tag}' tag`;

		const command = vscode.commands.registerCommand(commandId, async () => {
			await addTagToCurrentCell(tagDef.tag);
		});

		registeredCommands.push(command);
		context.subscriptions.push(command);
	});
}

export function normalizeId(tag: string): string {
	// Convert tag to a valid command ID
	// Replace spaces and special characters with hyphens, convert to lowercase
	return tag.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens
}

async function addTagToCurrentCell(tag: string) {
	try {
		const notebookEditor = vscode.window.activeNotebookEditor;

		if (!notebookEditor) {
			vscode.window.showErrorMessage('No active notebook');
			return;
		}

		const notebook = notebookEditor.notebook;
		const selection = notebookEditor.selections[0];

		if (!selection) {
			vscode.window.showErrorMessage('No cell selected');
			return;
		}

		const cellIndex = selection.start;

		if (cellIndex >= notebook.cellCount) {
			vscode.window.showErrorMessage('No cell selected');
			return;
		}

		const cell = notebook.cellAt(cellIndex);

		// Get current metadata - cell.metadata contains the custom metadata
		// The structure has a nested 'metadata' property that contains the actual .ipynb metadata
		const cellMetadata: any = cell.metadata;
		const actualMetadata = cellMetadata.metadata || {};
		const currentTags: string[] = actualMetadata.tags || [];

		// Check if tag already exists
		if (currentTags.includes(tag)) {
			vscode.window.showInformationMessage(`Tag "${tag}" already exists on this cell`);
			return;
		}

		// Add the new tag
		const newTags = [...currentTags, tag];

		// Create new metadata - need to update the nested metadata.metadata structure
		const newMetadata = {
			...cellMetadata,
			metadata: {
				...actualMetadata,
				tags: newTags
			}
		};

		// Apply the metadata change
		const edit = new vscode.WorkspaceEdit();
		const notebookEdit = vscode.NotebookEdit.updateCellMetadata(cellIndex, newMetadata);
		edit.set(notebook.uri, [notebookEdit]);

		const success = await vscode.workspace.applyEdit(edit);

		if (!success) {
			vscode.window.showErrorMessage(`Failed to add tag: ${tag}`);
			return;
		}

		vscode.window.showInformationMessage(`Added tag: ${tag}`);
	} catch (error) {
		console.error(`Error adding tag:`, error);
		vscode.window.showErrorMessage(`Error adding tag: ${error}`);
	}
}

export function deactivate() {
	registeredCommands.forEach(cmd => cmd.dispose());
}