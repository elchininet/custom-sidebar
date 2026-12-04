import {
    ConsoleMessage,
    Page,
    PlaywrightTestArgs
} from '@playwright/test';
import { expect } from 'playwright-test-coverage';
import {
    CONFIG_PATH,
    MOBILE_VIEWPORT_SIZE,
    SELECTORS
} from './constants';

export const addConfigExtendedRoute = async (page: Page, options: Record<string, unknown>): Promise<void> => {
    await page.route(CONFIG_PATH, async route => {
        const response = await route.fetch();
        const json = await response.json();
        const jsonExtended = {
            ...json,
            ...options
        };
        await route.fulfill({
            response,
            json: jsonExtended
        });
    });
};

export const fulfillJson = async (page: Page, json: Record<string, unknown>): Promise<void> => {
    await page.route(CONFIG_PATH, async route => {
        await route.fulfill({ json });
    });
};

export const changeToMobileViewport = async (page: Page): Promise<void> => {
    await page.setViewportSize(MOBILE_VIEWPORT_SIZE);
    await page.waitForTimeout(500);
};

export const waitForBasicElements = async (page: Page): Promise<void> => {
    await expect(page.locator(SELECTORS.LAUNCH_SCREEN)).not.toBeInViewport({ timeout: 30000 });
    await expect(page.locator(SELECTORS.HOME_ASSISTANT)).toBeVisible();
    await expect(page.locator(SELECTORS.HOME_ASSISTANT_MAIN)).toBeVisible();
    await expect(page.locator(SELECTORS.HA_DRAWER)).toBeVisible();
    await expect(page.locator(SELECTORS.HA_SIDEBAR)).toBeAttached();
};

export const waitForMainElements = async (page: Page, includeSidebar = true): Promise<void> => {
    await waitForBasicElements(page);
    if (includeSidebar) {
        await expect(page.locator(SELECTORS.HA_SIDEBAR)).toBeVisible();
    } else {
        await expect(page.locator(SELECTORS.HA_SIDEBAR)).not.toBeVisible();
    }
};

export const navigateHome = async (page: Page, includeSidebar = true): Promise<void> => {
    await page.goto('/');
    await page.waitForURL(/.*\/lovelace/);
    await waitForMainElements(page, includeSidebar);
    await expect(page.locator(SELECTORS.HUI_VIEW)).toBeVisible();
    // If there is a notification visible, dismiss it
    const notifications = page.locator(SELECTORS.NOTIFICATIONS);
    const notificationBadge = notifications.locator('span.badge[slot="end"]');
    const isBadgeVisible = await notificationBadge.isVisible();
    // Avoid screenshots failing because a notification badge appearing
    if (isBadgeVisible) {
        const notificationsDrawer = page.locator(SELECTORS.NOTIFICATIONS_DRAWER);
        const closeNotificationDrawer = notificationsDrawer.locator(SELECTORS.CLOSE_NOTIFICATIONS_DRAWER);
        await notifications.click();
        await expect(closeNotificationDrawer).toBeVisible();
        const notificationItem = notificationsDrawer.locator(SELECTORS.DISMISS_NOTIFICATION_ITEM).first();
        await notificationItem.click();
        await expect(closeNotificationDrawer).not.toBeVisible();
        await page.reload();
        await waitForMainElements(page, includeSidebar);
        await expect(notificationBadge).not.toBeVisible();
    }
};

export const navigateToProfile = async (page: Page): Promise<void> => {
    await page.goto('/profile/preferences');
    await page.waitForURL(/.*\/profile\/preferences$/);
    await waitForMainElements(page);
    await expect(page.locator(SELECTORS.PROFILE_EDIT_BUTTON)).toBeVisible();
};

export const waitForSidebarAnimations = async (page: Page): Promise<void> => {
    const sidebar = page.locator(SELECTORS.HA_SIDEBAR);
    await sidebar.evaluate(
        (element: Element) => {
            const finishedAnimations = element.getAnimations({subtree: true}).map((animation: Animation) => animation.finished);
            return Promise.all(finishedAnimations);
        }
    );
};

export const getSidebarWidth = async (page: Page, isMobile: boolean): Promise<number> => {
    await waitForSidebarAnimations(page);
    const sidebar = page.locator(SELECTORS.HA_SIDEBAR);
    const sidebarWidth = await sidebar.evaluate((element: HTMLElement) => element.offsetWidth);
    return isMobile
        ? sidebarWidth
        : sidebarWidth + 1;
};

export const waithForError = async (page: Page, errorMessage: string): Promise<void> => {
    return new Promise<void>((resolve) => {
        const listener = (error: Error): void => {
            if (error.message.includes(errorMessage)) {
                page.off('pageerror', listener);
                resolve();
            }
        };
        page.on('pageerror', listener);
    });
};

export const waitForErrors = async (page: Page, timeoutDelay = 1000): Promise<string[]> => {
    return new Promise((resolve) => {
        let timeout: ReturnType<typeof setTimeout> | undefined = undefined;
        const errors: string[] = [];
        const resolvePromise = (): void => {
            clearTimeout(timeout);
            timeout = setTimeout(() => {
                page.off('pageerror', listener);
                resolve(errors);
            }, timeoutDelay);
        };
        const listener = (error: Error): void => {
            errors.push(error.message);
            resolvePromise();
        };
        page.on('pageerror', listener);
        resolvePromise();
    });
};

export const waitForWarning = async (page: Page, warningMessage: string): Promise<void> => {
    return new Promise<void>((resolve) => {
        const listener = (message: ConsoleMessage): void => {
            if (
                message.type() === 'warning' &&
                message.text().includes(warningMessage)
            ) {
                page.off('console', listener);
                resolve();
            }
        };
        page.on('console', listener);
    });
};

export const waitForWarnings = async (page: Page): Promise<string[]> => {
    return new Promise((resolve) => {
        let timeout: ReturnType<typeof setTimeout> | undefined = undefined;
        const warnings: string[] = [];
        const resolvePromise = (): void => {
            clearTimeout(timeout);
            timeout = setTimeout(() => {
                page.off('console', listener);
                resolve(warnings);
            }, 1000);
        };
        const listener = (message: ConsoleMessage): void => {
            if (message.type() === 'warning') {
                warnings.push(message.text());
                resolvePromise();
            }
        };
        page.on('console', listener);
        resolvePromise();
    });
};

export const waitForLogMessage = async (page: Page, logMessage: string): Promise<void> => {
    return new Promise<void>((resolve) => {
        const listener = (message: ConsoleMessage): void => {
            if (
                message.type() === 'log' &&
                message.text().includes(logMessage)
            ) {
                page.off('console', listener);
                resolve();
            }
        };
        page.on('console', listener);
    });
};

export const waitForLogMessages = async (page: Page): Promise<string[]> => {
    return new Promise((resolve) => {
        let timeout: ReturnType<typeof setTimeout> | undefined = undefined;
        const logs: string[] = [];
        const resolvePromise = (): void => {
            clearTimeout(timeout);
            timeout = setTimeout(() => {
                page.off('console', listener);
                resolve(logs);
            }, 1000);
        };
        const listener = (message: ConsoleMessage): void => {
            if (['log', 'startGroup', 'endGroup'].includes(message.type())) {
                logs.push(message.text());
                resolvePromise();
            }
        };
        page.on('console', listener);
        resolvePromise();
    });
};

export const noCacheRoute = async ({ page }: PlaywrightTestArgs): Promise<void> => {
    await page.route('**', route => route.continue());
};