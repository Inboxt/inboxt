import '@mantine/core/styles.css';
import './main.css';

import { ApolloProvider } from '@apollo/client/react';
import { ModalsProvider } from '@mantine/modals';
import * as Sentry from '@sentry/react';
import { RouterProvider } from '@tanstack/react-router';
import { StrictMode } from 'react';
import ReactDOM from 'react-dom/client';
import { Toaster } from 'sonner';

import { AppThemeProvider } from '@inboxt/ui';

import { ThemeColorSync } from '~components/ThemeColorSync';
import { ContentSelectionProvider } from '~context/content-selection';
import { client } from '~lib/graphql/client.ts';
import { fetchRuntimeConfig, runtimeConfig } from '~lib/runtime-config';
import { AddContentModal } from '~modals/AddContentModal';
import { ApiTokensModal } from '~modals/ApiTokensModal';
import { CreateApiTokenModal } from '~modals/CreateApiTokenModal';
import { CreateLabelModal } from '~modals/CreateLabelModal';
import { CreateSavedQueryModal } from '~modals/CreateSavedQueryModal';
import { DeleteAccountModal } from '~modals/DeleteAccountModal';
import { EditInfoModal } from '~modals/EditInfoModal';
import { EmailsModal } from '~modals/EmailsModal/EmailsModal';
import { ExportDataModal } from '~modals/ExportDataModal';
import { ImportModal } from '~modals/ImportModal';
import { LabelsModal } from '~modals/LabelsModal';
import { LabelsSelectionModal } from '~modals/LabelsSelectionModal';
import { ProfileModal } from '~modals/ProfileModal';
import { SavedQueriesModal } from '~modals/SavedQueriesModal';
import { StatsModal } from '~modals/StatsModal';
import { VerifyEmailModal } from '~modals/VerifyEmailModal';

import './hooks/usePwaInstall';
import { router } from './router';
import { appTheme } from './theme';

// Only refetches queries actually left in an error state after the app resumes from the background.
function registerVisibilityRefetch() {
	document.addEventListener('visibilitychange', () => {
		if (document.visibilityState !== 'visible') {
			return;
		}

		for (const observableQuery of client.getObservableQueries()) {
			if (observableQuery.getCurrentResult().error) {
				void observableQuery.refetch();
			}
		}
	});
}

async function init() {
	await fetchRuntimeConfig();
	registerVisibilityRefetch();

	if (import.meta.env.PROD && runtimeConfig.webErrorsDsn) {
		Sentry.init({
			dsn: runtimeConfig.webErrorsDsn,
		});
	}

	ReactDOM.createRoot(document.getElementById('root')!).render(
		<StrictMode>
			<ApolloProvider client={client}>
				<AppThemeProvider themeOverride={appTheme}>
					<ThemeColorSync />
					<ContentSelectionProvider>
						<ModalsProvider
							modals={{
								labels: LabelsModal,
								labelsSelection: LabelsSelectionModal,
								profile: ProfileModal,
								createLabel: CreateLabelModal,
								verifyEmail: VerifyEmailModal,
								emails: EmailsModal,
								deleteAccount: DeleteAccountModal,
								addContent: AddContentModal,
								exportData: ExportDataModal,
								import: ImportModal,
								apiTokens: ApiTokensModal,
								createApiToken: CreateApiTokenModal,
								savedQueries: SavedQueriesModal,
								createSavedQuery: CreateSavedQueryModal,
								stats: StatsModal,
								editInfo: EditInfoModal,
							}}
						>
							<RouterProvider router={router} />
							<Toaster position="bottom-left" />
						</ModalsProvider>
					</ContentSelectionProvider>
				</AppThemeProvider>
			</ApolloProvider>
		</StrictMode>,
	);
}

void init();
