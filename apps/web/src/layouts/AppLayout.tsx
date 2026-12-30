import { Box, Center, Flex } from '@mantine/core';
import { useDocumentTitle } from '@mantine/hooks';
import { useRouteContext } from '@tanstack/react-router';
import { ReactNode } from 'react';

import { Header } from '~components/Header';
import { Navbar } from '~components/Navbar';
import { UnverifiedEmailAlert } from '~components/UnverifiedEmailAlert';
import { useScreenQuery } from '~hooks/useScreenQuery';

import { Route } from '../routes/_auth';

import classes from './AppLayout.module.css';

type AppLayoutProps = {
	children: ReactNode;
};

export const AppLayout = ({ children }: AppLayoutProps) => {
	const routeData = useRouteContext({ from: Route.id });
	const isAboveMdScreen = useScreenQuery('md', 'above');
	useDocumentTitle('Inboxt');

	if (isAboveMdScreen) {
		return (
			<Box className={classes.layoutRoot}>
				<UnverifiedEmailAlert user={routeData.user} />

				<Box className={classes.layoutBody}>
					<Navbar />

					<Center className={classes.layout}>
						<Box className={classes.contentWide}>
							<Header />

							{children}
						</Box>
					</Center>
				</Box>
			</Box>
		);
	}

	return (
		<Box className={classes.layoutRoot}>
			<UnverifiedEmailAlert user={routeData.user} />

			<Center className={classes.layout}>
				<Flex className={classes.container}>
					<Navbar />

					<Box className={classes.content}>
						<Header />

						{children}
					</Box>
				</Flex>
			</Center>
		</Box>
	);
};
