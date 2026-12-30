import { modals as mantineModals } from '@mantine/modals';

import { SavedItem } from '~lib/graphql';

import type { ExportDataModalProps } from '~modals/ExportDataModal/ExportDataModal.tsx';

const slideUp = {
	transition: {
		in: { transform: 'translateY(0)' },
		out: { transform: 'translateY(100%)' },
		transitionProperty: 'transform',
	},
	duration: 280,
};

const openModal = (options: Parameters<typeof mantineModals.openContextModal>[0]) => {
	const fillsScreen =
		options.className?.includes('fullscreen-modal') &&
		window.matchMedia('(max-width: 768px)').matches;

	return mantineModals.openContextModal(
		fillsScreen ? { ...options, transitionProps: slideUp } : options,
	);
};

export const modals = {
	openLabelsModal: () => {
		return openModal({
			modal: 'labels',
			size: 540,
			centered: true,
			title: 'Labels',
			closeOnEscape: false,
			innerProps: {},
			className: 'fullscreen-modal fullscreen-modal-fixed-footer',
		});
	},

	openLabelsSelectionModal: ({
		itemIds,
		onClose,
	}: {
		itemIds: string[];
		onClose?: () => void;
	}) => {
		return openModal({
			modal: 'labelsSelection',
			size: 540,
			centered: true,
			title: 'Label as',
			onClose,
			innerProps: {
				itemIds,
			},
		});
	},

	openProfileModal: () => {
		return openModal({
			modal: 'profile',
			size: 640,
			centered: true,
			title: 'Profile',
			innerProps: {},
			className: 'fullscreen-modal',
		});
	},
	openStatsModal: () => {
		return openModal({
			modal: 'stats',
			size: 640,
			centered: true,
			title: 'Reading stats',
			innerProps: {},
			className: 'fullscreen-modal',
		});
	},

	openCreateLabelModal: () => {
		return openModal({
			modal: 'createLabel',
			size: 540,
			centered: true,
			title: 'Create label',
			innerProps: {},
		});
	},

	openVerifyEmailModal: () => {
		return openModal({
			modal: 'verifyEmail',
			size: 540,
			title: 'Verify email',
			innerProps: {},
			className: 'fullscreen-modal',
		});
	},

	openEmailsModal: () => {
		return openModal({
			modal: 'emails',
			size: 640,
			title: 'Email addresses',
			centered: true,
			innerProps: {},
			className: 'fullscreen-modal fullscreen-modal-fixed-footer',
		});
	},

	openDeleteAccountModal: () => {
		return openModal({
			modal: 'deleteAccount',
			size: 540,
			title: 'Delete account',
			centered: true,
			innerProps: {},
		});
	},

	openAddContentModal: () => {
		return openModal({
			modal: 'addContent',
			size: 540,
			title: 'Add',
			centered: true,
			innerProps: {},
		});
	},

	openConfirmModal: (payload: Record<string, unknown>) => {
		return mantineModals.openConfirmModal({
			size: 540,
			styles: { body: { fontSize: 'var(--mantine-font-size-sm)' } },
			groupProps: {
				justify: 'space-between',
			},
			...payload,
		});
	},

	openExportDataModal: ({ title, type }: ExportDataModalProps & { title: string }) => {
		return openModal({
			modal: 'exportData',
			size: 640,
			centered: true,
			title: title,
			innerProps: {
				type,
			},
			className: 'fullscreen-modal',
		});
	},

	openImportModal: () => {
		return openModal({
			modal: 'import',
			size: 640,
			centered: true,
			title: 'Import data',
			innerProps: {},
			className: 'fullscreen-modal',
		});
	},

	openApiTokensModal: () => {
		return openModal({
			modal: 'apiTokens',
			size: 640,
			title: 'API tokens',
			centered: true,
			innerProps: {},
			className: 'fullscreen-modal fullscreen-modal-fixed-footer',
		});
	},

	openCreateApiTokenModal: (innerProps: { onCreated?: () => void } = {}) => {
		return openModal({
			modal: 'createApiToken',
			size: 640,
			title: 'Create API token',
			centered: true,
			innerProps,
			className: 'fullscreen-modal',
		});
	},

	openSavedQueriesModal: () => {
		return openModal({
			modal: 'savedQueries',
			size: 540,
			centered: true,
			title: 'Saved queries',
			closeOnEscape: false,
			innerProps: {},
			className: 'fullscreen-modal fullscreen-modal-fixed-footer',
		});
	},

	openCreateSavedQueryModal: (innerProps: { query?: string } = {}) => {
		return openModal({
			modal: 'createSavedQuery',
			size: 540,
			centered: true,
			title: 'Save search',
			innerProps,
		});
	},

	openEditInfoModal: ({ item }: { item: SavedItem }) => {
		return openModal({
			modal: 'editInfo',
			size: 540,
			centered: true,
			title: 'Edit item details',
			innerProps: { item },
			className: 'fullscreen-modal',
		});
	},

	closeAll: () => {
		mantineModals.closeAll();
	},

	close: (id: string) => {
		mantineModals.close(id);
	},

	update: (id: string, props: Record<string, unknown>) => {
		mantineModals.updateContextModal({ modalId: id, ...props });
	},
};
