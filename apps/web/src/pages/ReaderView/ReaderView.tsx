import { useApolloClient, useMutation, useQuery } from '@apollo/client/react';
import {
	ActionIcon,
	Anchor,
	Box,
	Button,
	Center,
	Group,
	MantineProvider,
	Skeleton,
	Stack,
	Text,
	Typography,
	UnstyledButton,
} from '@mantine/core';
import { useDebouncedCallback, useDocumentTitle } from '@mantine/hooks';
import { IconArrowLeft, IconHighlight } from '@tabler/icons-react';
import { useCanGoBack, useNavigate, useParams, useRouter } from '@tanstack/react-router';
import clsx from 'clsx';
import { useEffect, useRef, useState, UIEvent } from 'react';

import { READER_THEMES } from '@inboxt/common';
import { LABEL_DOT_RING } from '@inboxt/ui';

import { AppName } from '~components/AppName';
import { HighlightableArticle } from '~components/HighlightableArticle';
import { ItemsOptions } from '~components/ItemsOptions';
import { NewsletterSubscriptionButton } from '~components/NewsletterSubscriptionButton';
import { ReaderSettingsOptions } from '~components/ReaderSettingsOptions';
import { ReadingProgressBar } from '~components/ReadingProgressBar';
import { useAdjacentItems } from '~hooks/useAdjacentItems';
import { useReaderSettings, makeReaderResolver } from '~hooks/useReaderSettings.tsx';
import { useReaderSwipeNavigation } from '~hooks/useReaderSwipeNavigation';
import { useScreenQuery } from '~hooks/useScreenQuery';
import { useTextHighlighting } from '~hooks/useTextSelection';
import {
	SAVED_ITEM,
	SavedItemType,
	UPDATE_READING_PROGRESS,
	SavedItem,
	GET_USER_STATS,
} from '~lib/graphql';
import { syncReadItems } from '~lib/graphql/cache';
import { Route } from '~routes/_auth._main.r.$id';

import { appTheme } from '../../theme';

import classes from './ReaderView.module.css';

export const ReaderView = () => {
	const isAboveXsScreen = useScreenQuery('xs', 'above');
	const isAboveMdScreen = useScreenQuery('md', 'above');
	const router = useRouter();
	const canGoBack = useCanGoBack();
	const navigate = useNavigate();
	const { effectiveTheme, contentSettings } = useReaderSettings();

	const { id } = useParams({ from: Route.id });
	const { data, loading, error, refetch } = useQuery(SAVED_ITEM, {
		variables: { query: { id } },
		fetchPolicy: 'cache-and-network',
	});
	const client = useApolloClient();
	const [updateReadingProgress] = useMutation(UPDATE_READING_PROGRESS, {
		refetchQueries: [GET_USER_STATS],
	});
	const { nextId, prevId } = useAdjacentItems(id);

	const [lastResumedId, setLastResumedId] = useState<string | null>(null);
	const [currentProgress, setCurrentProgress] = useState(0);
	const [headerCollapsed, setHeaderCollapsed] = useState(false);
	const [isActionsLoading, setIsActionsLoading] = useState(false);
	const prevScrollTop = useRef(0);

	const isRestoringScroll =
		!!data?.savedItem && lastResumedId !== id && (data.savedItem.readingProgress || 0) > 0;

	const isMounted = useRef(false);
	const readItems = useRef<SavedItem[]>([]);

	// Takes the article's id, as by the time it runs another article may be open.
	const saveProgress = useDebouncedCallback(
		async (itemId: string, progress: number) => {
			const result = await updateReadingProgress({
				variables: { data: { id: itemId, progress } },
			});

			const updated = result.data?.updateReadingProgress as SavedItem | undefined;
			if (!updated?.readAt) {
				return;
			}

			if (isMounted.current) {
				readItems.current.push(updated);
			} else {
				syncReadItems(client, [updated]);
			}
		},
		{ delay: 1000, flushOnUnmount: true },
	);

	// Save right away when moving on to another article.
	useEffect(() => () => saveProgress.flush(), [id, saveProgress]);

	// Next and Previous follow the list behind the reader, so finished articles leave it on exit.
	useEffect(() => {
		isMounted.current = true;

		return () => {
			isMounted.current = false;
			if (readItems.current.length > 0) {
				syncReadItems(client, readItems.current);
				readItems.current = [];
			}
		};
	}, [client]);

	const handleScroll = (e: UIEvent<HTMLDivElement>) => {
		const container = e.currentTarget;
		const { scrollTop, scrollHeight, clientHeight } = container;
		const maxScroll = scrollHeight - clientHeight;

		if (maxScroll <= 0) {
			return;
		}

		const progress = Math.min(1, Math.max(0, scrollTop / maxScroll));
		setCurrentProgress(progress);
		// Until the saved place is restored, scroll events come from us, not from reading.
		if (lastResumedId === id) {
			void saveProgress(id, progress);
		}

		if (!isAboveMdScreen) {
			const isScrollingDown = scrollTop > prevScrollTop.current;

			if (scrollTop > 50) {
				if (isScrollingDown && !headerCollapsed) {
					setHeaderCollapsed(true);
				} else if (!isScrollingDown && headerCollapsed) {
					setHeaderCollapsed(false);
				}
			} else {
				setHeaderCollapsed(false);
			}
		} else {
			// Desktop: "just sits there" and doesn't care about scrolling
			setHeaderCollapsed(false);
		}

		prevScrollTop.current = scrollTop;
	};

	const { handleTouchStart, handleTouchMove, handleTouchEnd } = useReaderSwipeNavigation({
		nextId,
		prevId,
		disabled: isActionsLoading,
		onNavigateToNext: () => {
			if (!nextId) {
				return;
			}

			void navigate({
				to: '/r/$id',
				params: { id: nextId },
				search: (prev) => prev,
				replace: true,
			});
		},
		onNavigateToPrev: () => {
			if (!prevId) {
				return;
			}

			void navigate({
				to: '/r/$id',
				params: { id: prevId },
				search: (prev) => prev,
				replace: true,
			});
		},
	});

	const readerRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const savedItem = data?.savedItem;
		if (savedItem && readerRef.current && lastResumedId !== id) {
			const progress = savedItem.readingProgress || 0;
			const container = readerRef.current;

			// While loading the page shows a placeholder, which is too short to scroll.
			if (loading) {
				return;
			}

			if (progress === 0) {
				setLastResumedId(id);
				setCurrentProgress(0);
				return;
			}

			// Immediately set the progress bar to the correct value
			setCurrentProgress(progress);

			// We need to wait a bit for the content to be rendered to get accurate scrollHeight
			// But since we are using useEffect with data as dependency, it should be mostly fine.
			// However, images might still be loading.
			const timer = window.setTimeout(() => {
				const { scrollHeight, clientHeight } = container;
				container.scrollTop = progress * (scrollHeight - clientHeight);
				setLastResumedId(id);
				setHeaderCollapsed(false);
				prevScrollTop.current = container.scrollTop;
			}, 100);

			return () => window.clearTimeout(timer);
		}
	}, [data?.savedItem, id, lastResumedId, loading]);

	useEffect(() => {
		if (readerRef.current && lastResumedId !== id) {
			readerRef.current.scrollTo(0, 0);
		}
	}, [id, lastResumedId]);

	useEffect(() => {
		const html = document.documentElement;
		const previous = html.getAttribute('data-mantine-color-scheme');

		return () => {
			if (previous) {
				html.setAttribute('data-mantine-color-scheme', previous);
			} else {
				html.removeAttribute('data-mantine-color-scheme');
			}
		};
	}, []);

	// The browser and status bar match the reader while it's open.
	useEffect(() => {
		const meta = document.querySelector('meta[name="theme-color"]');
		const previous = meta?.getAttribute('content');
		meta?.setAttribute('content', READER_THEMES[effectiveTheme].background);

		return () => {
			if (previous) {
				meta?.setAttribute('content', previous);
			}
		};
	}, [effectiveTheme]);

	useEffect(() => {
		setHeaderCollapsed(false);
	}, [id]);

	const savedItem = data?.savedItem;
	const title = savedItem?.title || '';
	const trimmedTitle = title.length > 50 ? title.slice(0, 50).trimEnd() + '...' : title;
	useDocumentTitle(trimmedTitle ? `${trimmedTitle} | Inboxt` : 'Inboxt');

	const readTimeMinutes = Math.ceil((savedItem?.wordCount || 0) / 240);
	// Without a source domain a lone "2 min" reads as noise, so fall back to the author.
	const headerSource = savedItem?.sourceDomain || savedItem?.author;
	const progressPercent = Math.round(currentProgress * 100);
	const eyebrow = [
		headerSource,
		`${readTimeMinutes} min`,
		progressPercent > 0 ? `${progressPercent}% read` : null,
	]
		.filter(Boolean)
		.join(' · ');

	const { selectedText, highlightSelection, rangeRect, hasValidSelection } = useTextHighlighting(
		undefined,
		savedItem?.id,
	);

	const handleGoBack = () => {
		if (canGoBack) {
			router.history.back();
		} else {
			void navigate({
				to: '/',
				search: (prev) => prev,
			});
		}
	};

	const handleActionComplete = async () => {
		if (nextId) {
			await navigate({
				to: '/r/$id',
				params: { id: nextId },
				search: (prev) => prev,
				replace: true,
			});
		} else {
			handleGoBack();
		}
	};

	const content =
		savedItem?.type === SavedItemType.Article
			? savedItem.article?.contentHtml
			: savedItem?.type === SavedItemType.Newsletter
				? savedItem.newsletter?.contentHtml
				: undefined;

	const loadingSkeleton = (
		<Center py="xxl" mt="lg">
			<Stack w={isAboveXsScreen ? '45em' : '100%'} gap="xxl">
				<Skeleton visible height={120} animate />
				<Skeleton visible height={560} animate />
			</Stack>
		</Center>
	);

	return (
		<Box
			ref={readerRef}
			pt={isAboveMdScreen ? 'md' : 0}
			px={isAboveXsScreen ? 'xl' : 'md'}
			className={classes.readerView}
			data-reader-theme={effectiveTheme}
			id="reader-root"
			onTouchStart={handleTouchStart}
			onTouchMove={handleTouchMove}
			onTouchEnd={handleTouchEnd}
			onScroll={handleScroll}
		>
			<MantineProvider
				forceColorScheme={effectiveTheme === 'dark' ? 'dark' : 'light'}
				cssVariablesResolver={makeReaderResolver(
					READER_THEMES[effectiveTheme],
					contentSettings,
				)}
				theme={appTheme}
				cssVariablesSelector="#reader-root"
			>
				{loading ? (
					loadingSkeleton
				) : (
					<>
						<Box
							className={clsx(
								classes.headerContainer,
								headerCollapsed && classes.headerCollapsed,
							)}
						>
							<Group
								onClick={handleGoBack}
								align="center"
								gap="xs"
								wrap="nowrap"
								style={isAboveMdScreen ? undefined : { flex: 1, minWidth: 0 }}
							>
								<UnstyledButton
									className={classes.backButton}
									hiddenFrom="md"
									aria-label="Back"
								>
									<IconArrowLeft size={18} stroke={1.75} />
								</UnstyledButton>
								<AppName />
							</Group>

							{selectedText && rangeRect && hasValidSelection ? (
								<ActionIcon
									variant="subtle"
									color="text"
									size="lg"
									onClick={(e) => {
										e.preventDefault();
										void highlightSelection();
									}}
									onTouchEnd={(e) => {
										e.preventDefault();
										void highlightSelection();
									}}
									hiddenFrom="md"
								>
									<IconHighlight />
								</ActionIcon>
							) : (
								<Box hiddenFrom="md">
									<ReaderSettingsOptions
										direction="row"
										item={(savedItem as SavedItem) || null}
										loading={isActionsLoading}
										onLoadingChange={setIsActionsLoading}
									/>
								</Box>
							)}

							{!isAboveMdScreen && (
								<ReadingProgressBar
									progress={currentProgress}
									className={classes.headerProgressBar}
								/>
							)}
						</Box>

						<Box visibleFrom="md" className={classes.readerSettingsContainer}>
							<Box className={classes.readerSettingsCard}>
								<ReaderSettingsOptions
									item={(data?.savedItem as SavedItem) || null}
									loading={isActionsLoading}
									onLoadingChange={setIsActionsLoading}
									onActionComplete={handleActionComplete}
									showAllOptions
								/>
							</Box>
						</Box>

						<Box style={{ position: 'relative', flex: 1 }}>
							{isRestoringScroll && (
								<Box
									style={{
										position: 'absolute',
										inset: 0,
										zIndex: 10,
										background: 'var(--mantine-color-body)',
									}}
								>
									{loadingSkeleton}
								</Box>
							)}

							<Box
								style={{
									visibility: isRestoringScroll ? 'hidden' : 'visible',
									opacity: isRestoringScroll ? 0 : 1,
									transition: 'opacity 0.2s ease-in-out',
								}}
							>
								<Center className={classes.article}>
									<Box className={classes.readerContent}>
										<Stack gap={28}>
											{savedItem && (
												<>
													<Box>
														<Box className={classes.eyebrow}>
															{eyebrow}
														</Box>

														<h1 className={classes.readerTitle}>
															{savedItem.title}
														</h1>

														{Boolean(savedItem.labels?.length) && (
															<Box className={classes.labels}>
																{(savedItem.labels || []).map(
																	(label) => (
																		<span
																			key={label.id}
																			className={
																				classes.label
																			}
																		>
																			<span
																				className={
																					classes.labelDot
																				}
																				style={{
																					backgroundColor:
																						label.color,
																					boxShadow:
																						LABEL_DOT_RING,
																				}}
																			/>
																			{label.name}
																		</span>
																	),
																)}
															</Box>
														)}

														<Box className={classes.byline}>
															{savedItem.sourceDomain &&
																savedItem.author && (
																	<span>{`By ${savedItem.author}`}</span>
																)}
															{savedItem.originalUrl && (
																<Anchor
																	inherit
																	href={savedItem.originalUrl}
																	target="_blank"
																>
																	See original
																</Anchor>
															)}
															{savedItem.newsletter?.subscription && (
																<NewsletterSubscriptionButton
																	subscription={
																		savedItem.newsletter
																			.subscription
																	}
																/>
															)}
														</Box>
													</Box>
												</>
											)}

											{!error && savedItem && !content && (
												<Text>{savedItem.description ?? ''}</Text>
											)}

											{!error && savedItem && content && (
												<Typography>
													<HighlightableArticle
														content={content || null}
														data={savedItem as SavedItem}
													/>
												</Typography>
											)}

											{(error || !savedItem) && (
												<Stack align="center" gap="xs">
													<Text ta="center">
														Something went wrong, and the article
														couldn't be loaded.
													</Text>

													<Button
														variant="light"
														loading={loading}
														onClick={() => void refetch()}
													>
														Try again
													</Button>
												</Stack>
											)}
										</Stack>
									</Box>
								</Center>
							</Box>
						</Box>

						{savedItem && (
							<Box className={classes.bottomToolbar} hiddenFrom="md">
								<ItemsOptions
									items={[savedItem as SavedItem]}
									mode="reader-toolbar"
									onActionComplete={handleActionComplete}
									onLoadingChange={setIsActionsLoading}
									onHighlightSelection={
										selectedText && rangeRect && hasValidSelection
											? highlightSelection
											: undefined
									}
								/>
							</Box>
						)}
					</>
				)}
			</MantineProvider>
		</Box>
	);
};
