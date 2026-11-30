import { expect, test } from 'playwright-test-coverage';
import { haConfigRequest } from './ha-services';
import {
    BASE_URL,
    CONFIG_FILES,
    HREFS,
    SELECTORS
} from './constants';
import { NAMESPACE } from '../src/constants';
import {
    fulfillJson,
    navigateHome,
    noCacheRoute,
    waitForLogMessage,
    waitForLogMessages,
    waitForWarning
} from './utilities';
import { getSidebarItem } from './selectors';

test.beforeAll(async ({ browser }) => {
    await haConfigRequest(browser, CONFIG_FILES.BASIC);
});

test.beforeEach(noCacheRoute);

test.describe('methods in JavaScript templates', () => {

    const item = {
        new_item: true,
        item: 'Check',
        icon: 'mdi:bullseye-arrow'
    };

    test('checkConfig should return a result', async ({ page }) => {

        await fulfillJson(
            page,
            {
                order: [
                    {
                        ...item,
                        on_click: {
                            action: 'javascript',
                            code: `
                                checkConfig()
                                    .then((response) => {
                                        console.log('The result is: ' + response.result);
                                    })
                            `
                        }
                    }
                ]
            }
        );

        await navigateHome(page);

        getSidebarItem(page, '#').click();

        await waitForLogMessage(page, 'The result is: valid');

    });

    test('renderTemplate should return the result of a Jinja template', async ({ page }) => {

        await fulfillJson(
            page,
            {
                order: [
                    {
                        ...item,
                        on_click: {
                            action: 'javascript',
                            code: `
                                renderTemplate('The time is: {{ now() }}')
                                    .then((response) => {
                                        console.log(response);
                                    })
                            `
                        }
                    }
                ]
            }
        );

        await navigateHome(page);

        getSidebarItem(page, '#').click();

        const logs = await waitForLogMessages(page);

        expect(logs).toEqual(
            expect.arrayContaining([
                expect.stringMatching(/The time is: \d{4}-\d{2}-\d{2} \d{2}:\d{2}:.*/)
            ])
        );

    });

    test('callService should execute the proper service', async ({ page }) => {

        const input = page.locator('ha-entity-toggle ha-switch input');

        await fulfillJson(
            page,
            {
                order: [
                    {
                        ...item,
                        on_click: {
                            action: 'javascript',
                            code: `
                                callService(
                                    'input_boolean',
                                    'toggle',
                                    {
                                        entity_id: 'input_boolean.my_switch'
                                    }
                                );
                            `
                        }
                    }
                ]
            }
        );

        await navigateHome(page);

        expect(input).not.toBeChecked();

        await getSidebarItem(page, '#').click();

        await page.waitForTimeout(500);

        expect(input).toBeChecked();

        await getSidebarItem(page, '#').click();

        await page.waitForTimeout(500);

        expect(input).not.toBeChecked();

    });

    test('openAlertDialog should open an alert dialog', async ({ page }) => {

        const title = 'Alert title';
        const text = 'Alert text';
        const confirmText = 'Confirm text';
        const logText = 'Text logged';

        const dialog = page.locator('dialog-box ha-dialog');
        const dialogTitle = dialog.locator('#dialog-box-title');
        const dialogDescription = dialog.locator('#dialog-box-description');
        const dialogButton = dialog.locator('ha-dialog-footer ha-button');

        await fulfillJson(
            page,
            {
                order: [
                    {
                        ...item,
                        on_click: {
                            action: 'javascript',
                            code: `
                                openAlertDialog({
                                    title: '${title}',
                                    text: '${text}',
                                    confirmText: '${confirmText}',
                                    confirm: () => {
                                        console.log('${logText}');
                                    }
                                })
                            `
                        }
                    }
                ]
            }
        );

        await navigateHome(page);

        await getSidebarItem(page, '#').click();

        await expect(dialogTitle).toHaveText(title);
        await expect(dialogDescription).toHaveText(text);
        await expect(dialogButton).toHaveText(confirmText);

        dialogButton.click();

        await waitForLogMessage(page, logText);

        await expect(dialogTitle).not.toBeVisible();

        await getSidebarItem(page, '#').click();

        await expect(dialogTitle).toHaveText(title);

        await dialogButton.click();
        await expect(dialog).not.toBeVisible();

    });

    test('openConfirmDialog should open a confirm dialog', async ({ page }) => {

        const title = 'Alert title';
        const text = 'Alert text';
        const confirmText = 'Confirm text';
        const dismissText = 'Dismiss text';
        const confirmLogText = 'Confirm text logged';
        const dismissLogText = 'Dismiss text logged';

        const dialog = page.locator('dialog-box ha-dialog');
        const dialogTitle = dialog.locator('#dialog-box-title');
        const dialogDescription = dialog.locator('#dialog-box-description');
        const dialogFirstButton = dialog.locator('ha-dialog-footer ha-button').first();
        const dialogLastButton = dialog.locator('ha-dialog-footer ha-button').last();

        await fulfillJson(
            page,
            {
                order: [
                    {
                        ...item,
                        on_click: {
                            action: 'javascript',
                            code: `
                                openConfirmDialog({
                                    title: '${title}',
                                    text: '${text}',
                                    confirmText: '${confirmText}',
                                    dismissText: '${dismissText}',
                                    confirm: () => {
                                        console.log('${confirmLogText}');
                                    },
                                    cancel: () => {
                                        console.log('${dismissLogText}');
                                    }
                                })
                            `
                        }
                    }
                ]
            }
        );

        await navigateHome(page);

        await getSidebarItem(page, '#').click();

        await expect(dialogTitle).toHaveText(title);
        await expect(dialogDescription).toHaveText(text);
        await expect(dialogFirstButton).toHaveText(dismissText);
        await expect(dialogLastButton).toHaveText(confirmText);

        dialogLastButton.click();

        await waitForLogMessage(page, confirmLogText);

        await expect(dialogTitle).not.toBeVisible();

        await getSidebarItem(page, '#').click();

        await expect(dialogTitle).toBeVisible();

        dialogFirstButton.click();

        await waitForLogMessage(page, dismissLogText);

    });

    test('openRestartDialog should open the restart Home Assistant dialog', async ({ page }) => {

        await fulfillJson(
            page,
            {
                order: [
                    {
                        ...item,
                        on_click: {
                            action: 'javascript',
                            code: 'openRestartDialog()'
                        }
                    }
                ]
            }
        );

        await navigateHome(page);

        const dialog = page.locator(SELECTORS.RESTART_RIALOG);
        const dialogTitle = page.locator(SELECTORS.RESTART_RIALOG_TITLE);
        const dialogCloseButton = page.locator(SELECTORS.RESTART_DIALOG_CLOSE_BUTTON);
        const title = 'Restart Home Assistant';

        await getSidebarItem(page, '#').click();

        await expect(dialogTitle).toContainText(title);

        await dialogCloseButton.click();

        await expect(dialog).not.toBeVisible();

        // It should reuse the dialog already registered in customComponents
        await getSidebarItem(page, '#').click();

        await expect(dialogTitle).toContainText(title);

        await dialogCloseButton.click();

        await expect(dialog).not.toBeVisible();

    });

    test('openMoreInfoDialog should open the more info dialog of an entity', async ({ page }) => {

        await fulfillJson(
            page,
            {
                order: [
                    {
                        ...item,
                        on_click: {
                            action: 'javascript',
                            code: 'openMoreInfoDialog("input_boolean.my_switch")'
                        }
                    }
                ]
            }
        );

        await navigateHome(page);

        await getSidebarItem(page, '#').click();

        expect(page.locator('ha-more-info-dialog .title .main')).toContainText('My Switch');

    });

    test.describe('navigate method', () => {

        test('navigate method without replace should navigate to a panel without replacing the url in the history', async ({ page }) => {

            await fulfillJson(
                page,
                {
                    order: [
                        {
                            ...item,
                            on_click: {
                                action: 'javascript',
                                code: `
                                    if (true) {
                                        navigate('/config/tools/yaml')
                                    }`
                            }
                        }
                    ]
                }
            );

            await navigateHome(page);

            await getSidebarItem(page, HREFS.TODO).click();

            await page.waitForURL(/.*\/todo/);

            await expect(page.locator(SELECTORS.TODO_PANEL)).toBeVisible();

            await getSidebarItem(page, '#').click();

            await expect(page).toHaveURL(/.*\/config\/tools\/yaml/);

            await expect(page.locator(SELECTORS.TOOLS_PANEL)).toBeVisible();

            await page.goBack();

            await page.waitForURL(/.*\/todo/);

        });

        test('navigate method with replace as true should navigate to a panel replacing the url in the history', async ({ page }) => {

            await fulfillJson(
                page,
                {
                    order: [
                        {
                            ...item,
                            on_click: {
                                action: 'javascript',
                                code: `
                                    if (true) {
                                        navigate('/config/tools/yaml', true)
                                    }`
                            }
                        }
                    ]
                }
            );

            await navigateHome(page);

            await getSidebarItem(page, HREFS.TODO).click();

            await page.waitForURL(/.*\/todo/);

            await expect(page.locator(SELECTORS.TODO_PANEL)).toBeVisible();

            await getSidebarItem(page, '#').click();

            await expect(page).toHaveURL(/.*\/config\/tools\/yaml/);

            await expect(page.locator(SELECTORS.TOOLS_PANEL)).toBeVisible();

            await page.goBack();

            await page.waitForURL(/.*\/lovelace/);

        });

        test('navigate method should not navigate to a panel and should throw a warning if the path doesn\'t start with "/"', async ({ page }) => {

            await fulfillJson(
                page,
                {
                    order: [
                        {
                            ...item,
                            on_click: {
                                action: 'javascript',
                                code: `
                                    if (true) {
                                        navigate('config/tools/yaml')
                                    }`
                            }
                        }
                    ]
                }
            );

            await navigateHome(page);

            getSidebarItem(page, '#').click();

            await waitForWarning(page, `${NAMESPACE}: ignoring navigate method using the path "config/tools/yaml" as it doesn't start with "/"`);

            await expect(page).not.toHaveURL(/\/config/);

        });

        test('should not execute a location-changed event not originated from custom-sidebar executed withing a 100 milliseconds offset of a navigate method', async ({ page }) => {

            const timeoutOptions = { timeout: 30000 };
            const toolsPath = '/config/tools/yaml';
            const toolsUrl = `${BASE_URL}${toolsPath}`;

            await fulfillJson(
                page,
                {
                    order: [
                        {
                            ...item,
                            on_click: {
                                action: 'javascript',
                                code: `
                                    navigate('${toolsPath}')`
                            }
                        }
                    ]
                }
            );

            const goToHomeEvent = async (withDetail: boolean) => {
                return page.evaluate((withDetail: boolean) => {
                    window.history.replaceState(null, '', '/lovelace');
                    window.dispatchEvent(
                        new CustomEvent(
                            'location-changed',
                            {
                                bubbles: true,
                                cancelable: false,
                                composed: true,
                                detail: withDetail
                                    ? {
                                        replace: true
                                    }
                                    : undefined
                            }
                        )
                    );
                }, withDetail);
            };

            await navigateHome(page);

            await getSidebarItem(page, '#').click();

            await goToHomeEvent(true);

            await expect(page.locator(SELECTORS.PANEL_CONFIG)).toBeVisible(timeoutOptions);
            await expect(page).toHaveURL(toolsUrl, timeoutOptions);

            await goToHomeEvent(false);

            await expect(page.locator(SELECTORS.PANEL_CONFIG)).toBeVisible(timeoutOptions);
            await expect(page).toHaveURL(toolsUrl, timeoutOptions);

        });

    });

    test.describe('fireEvent method', () => {

        test('fireEvent method should trigger a custom event in the node sent with the sent detail parameter', async ({ page }) => {

            await fulfillJson(
                page,
                {
                    order: [
                        {
                            ...item,
                            on_click: {
                                action: 'javascript',
                                code: `
                                    fireEvent(
                                        document,
                                        'll-custom',
                                        {
                                          someProp: 'test'
                                        }
                                    );
                                    `
                            }
                        }
                    ]
                }
            );

            await navigateHome(page);

            const eventPromise = page.evaluate(() => {
                return new Promise<void>((resolve, reject) => {
                    document.addEventListener('ll-custom', (event: Event) => {
                        const customEvent = event as CustomEvent;
                        if (customEvent.detail?.someProp === 'test') {
                            resolve();
                        } else {
                            reject();
                        }
                    });
                });
            });

            getSidebarItem(page, '#').click();

            await eventPromise;

        });

        test('fireEvent method should trigger a custom event in the node sent with a null detail parameter if detail is not sent', async ({ page }) => {

            await fulfillJson(
                page,
                {
                    order: [
                        {
                            ...item,
                            on_click: {
                                action: 'javascript',
                                code: `
                                    fireEvent(
                                        document,
                                        'll-custom'
                                    );
                                    `
                            }
                        }
                    ]
                }
            );

            await navigateHome(page);

            const eventPromise = page.evaluate(() => {
                return new Promise<void>((resolve, reject) => {
                    document.addEventListener('ll-custom', (event: Event) => {
                        const customEvent = event as CustomEvent;
                        if (customEvent.detail === null) {
                            resolve();
                        } else {
                            reject();
                        }
                    });
                });
            });

            getSidebarItem(page, '#').click();

            await eventPromise;

        });

        test('fireEvent method should trigger a custom event in the home-assistant element if node parameter is not sent', async ({ page }) => {

            await fulfillJson(
                page,
                {
                    order: [
                        {
                            ...item,
                            on_click: {
                                action: 'javascript',
                                code: `
                                    fireEvent(
                                        'll-custom',
                                        {
                                          someProp: 'test'
                                        }
                                    );
                                    `
                            }
                        }
                    ]
                }
            );

            await navigateHome(page);

            const eventPromise = page.evaluate(() => {
                return new Promise<void>((resolve, reject) => {
                    const homeAssistant = document.querySelector('home-assistant')!;
                    homeAssistant.addEventListener('ll-custom', (event: Event) => {
                        const customEvent = event as CustomEvent;
                        if (customEvent.detail?.someProp === 'test') {
                            resolve();
                        } else {
                            reject();
                        }
                    });
                });
            });

            getSidebarItem(page, '#').click();

            await eventPromise;

        });

        test('fireEvent method should trigger a custom event in the home-assistant element with a null detail object if node and detail parameters are not sent', async ({ page }) => {

            await fulfillJson(
                page,
                {
                    order: [
                        {
                            ...item,
                            on_click: {
                                action: 'javascript',
                                code: `
                                    fireEvent('ll-custom');
                                    `
                            }
                        }
                    ]
                }
            );

            await navigateHome(page);

            const eventPromise = page.evaluate(() => {
                return new Promise<void>((resolve, reject) => {
                    const homeAssistant = document.querySelector('home-assistant')!;
                    homeAssistant.addEventListener('ll-custom', (event: Event) => {
                        const customEvent = event as CustomEvent;
                        if (customEvent.detail === null) {
                            resolve();
                        } else {
                            reject();
                        }
                    });
                });
            });

            getSidebarItem(page, '#').click();

            await eventPromise;

        });

        test('fireEvent method should throw an error as a warning if the type parameter is not a string (test 1)', async ({ page }) => {

            await fulfillJson(
                page,
                {
                    order: [
                        {
                            ...item,
                            on_click: {
                                action: 'javascript',
                                code: `
                                    fireEvent(document, ['ll-custom']);
                                    `
                            }
                        }
                    ]
                }
            );

            await navigateHome(page);

            getSidebarItem(page, '#').click();

            await waitForWarning(page, 'fireEvent method needs a string as event "type"');

        });

        test('fireEvent method should throw an error as a warning if the type parameter is not a string (test 2)', async ({ page }) => {

            await fulfillJson(
                page,
                {
                    order: [
                        {
                            ...item,
                            on_click: {
                                action: 'javascript',
                                code: `
                                    fireEvent(['ll-custom']);
                                    `
                            }
                        }
                    ]
                }
            );

            await navigateHome(page);

            getSidebarItem(page, '#').click();

            await waitForWarning(page, 'fireEvent method needs a string as event "type"');

        });

    });

    test.describe('showToast method', () => {

        test('showToast with a string message', async ({ page }) => {

            await fulfillJson(
                page,
                {
                    order: [
                        {
                            ...item,
                            on_click: {
                                action: 'javascript',
                                code: `
                                    showToast({
                                        message: 'Test message'
                                    })    
                                `
                            }
                        }
                    ]
                }
            );

            await navigateHome(page);

            getSidebarItem(page, '#').click();

            const toast = page.locator(SELECTORS.TOAST_MESSAGE);
            await expect(toast).toContainText('Test message');

        });

        test('showToast with a translation key', async ({ page }) => {

            await fulfillJson(
                page,
                {
                    order: [
                        {
                            ...item,
                            on_click: {
                                action: 'javascript',
                                code: `
                                    showToast({
                                        message: {
                                            translationKey: 'ui.common.copied_clipboard'
                                        }
                                    })    
                                `
                            }
                        }
                    ]
                }
            );

            await navigateHome(page);

            getSidebarItem(page, '#').click();

            const toast = page.locator(SELECTORS.TOAST_MESSAGE);
            await expect(toast).toContainText('Copied to clipboard');

        });

        test('showToast with action', async ({ page }) => {

            await fulfillJson(
                page,
                {
                    order: [
                        {
                            ...item,
                            on_click: {
                                action: 'javascript',
                                code: `
                                    showToast({
                                        message: 'Test toast',
                                        action: {
                                            action: () => console.log('Toast clicked'),
                                            text: 'Toast action'
                                        }
                                    })    
                                `
                            }
                        }
                    ]
                }
            );

            await navigateHome(page);

            getSidebarItem(page, '#').click();

            const toastButton = page.locator(SELECTORS.TOAST_BUTTON);
            await expect(toastButton).toContainText('Toast action');
            toastButton.click();

            await waitForLogMessage(page, 'Toast clicked');

        });

    });

    test('activateItem should set the clicked item active', async ({ page }) => {

        const SELECTED_CLASSNAME = /(^|\s)selected(\s|$)/;

        await fulfillJson(
            page,
            {
                order: [
                    {
                        ...item,
                        on_click: {
                            action: 'javascript',
                            code: `
                                navigate('/config/tools/yaml');
                                activateItem(item.element);
                            `
                        }
                    }
                ]
            }
        );

        const sidebarItem = getSidebarItem(page, '#');

        await navigateHome(page);

        await page.waitForTimeout(1000);

        expect(sidebarItem).not.toHaveClass(SELECTED_CLASSNAME);
        expect(sidebarItem).toHaveAttribute('tabIndex', '-1');

        await sidebarItem.click();
        // Waiting one second because the activateItem item has a small delay before being executed
        await page.waitForTimeout(1000);

        expect(sidebarItem).toHaveClass(SELECTED_CLASSNAME);
        expect(sidebarItem).toHaveAttribute('tabIndex', '0');

    });

    test.describe('methods to localize', () => {

        [
            // localize
            {
                title: 'localize using the translation resource "ui.common.remove" should return "Remove"',
                code: 'localize("ui.common.remove")',
                expected: 'Remove'
            },
            {
                title: 'localize using the translation resource "ui.weekdays.friday" should return "Friday"',
                code: 'localize("ui.weekdays.friday")',
                expected: 'Friday'
            }
        ].forEach(({ title, code, expected }): void => {

            test(title, async ({ page }) => {

                await fulfillJson(
                    page,
                    {
                        order: [
                            {
                                ...item,
                                on_click: {
                                    action: 'javascript',
                                    code: `
                                        console.log(
                                            "===> " + ${code}
                                        );
                                    `
                                }
                            }
                        ]
                    }
                );

                await navigateHome(page);

                getSidebarItem(page, '#').click();

                await waitForLogMessage(page, `===> ${expected}`);

            });

        });

        [
            // localizeAsync
            {
                title: 'localizeAsync using the translation resource "ui.common.remove" should resolve to "Remove"',
                code: 'localizeAsync("ui.common.remove")',
                expected: 'Remove'
            },
            {
                title: 'localizeAsync using the translation resource "ui.weekdays.friday" should resolve to "Friday"',
                code: 'localizeAsync("ui.weekdays.friday")',
                expected: 'Friday'
            }
        ].forEach(({ title, code, expected }): void => {

            test(title, async ({ page }) => {

                await fulfillJson(
                    page,
                    {
                        order: [
                            {
                                ...item,
                                on_click: {
                                    action: 'javascript',
                                    code: `
                                        ${code}.then((result) => {
                                            console.log("===> " + result);
                                        });
                                    `
                                }
                            }
                        ]
                    }
                );

                await navigateHome(page);

                getSidebarItem(page, '#').click();

                await waitForLogMessage(page, `===> ${expected}`);

            });

        });

    });

    test.describe('methods to format date and time', () => {

        [
            // formatDate
            {
                title: 'formatDate should return a formatted date from a string',
                code: 'formatDate("2025-12-01")',
                expected: 'December 1, 2025'
            },
            {
                title: 'formatDate should return a formatted date form a date',
                code: 'formatDate(new Date("2025-12-02"))',
                expected: 'December 2, 2025'
            },
            // formatDateTime
            {
                title: 'formatDateTime should return a formatted date with time form a string',
                code: 'formatDateTime("2025-12-01T15:35")',
                expected: 'December 1, 2025 at 3:35 PM'
            },
            {
                title: 'formatDateTime should return a formatted date with time form a date',
                code: 'formatDateTime(new Date("2025-12-02T18:45"))',
                expected: 'December 2, 2025 at 6:45 PM'
            },
            // formatTime
            {
                title: 'formatTime should return a formatted time form a time string',
                code: 'formatTime("01:05")',
                expected: '1:05 AM'
            },
            {
                title: 'formatTime should return a formatted time form a date string',
                code: 'formatTime("2025-12-01T13:27")',
                expected: '1:27 PM'
            },
            {
                title: 'formatTime should return a formatted time form a date',
                code: 'formatTime(new Date("2025-12-01T23:55"))',
                expected: '11:55 PM'
            },
            // getRelativeTime in the past
            {
                title: 'getRelativeTime should return a relative time in years from a string',
                code: 'getRelativeTime("2024-12-01")',
                expected: 'last year'
            },
            {
                title: 'getRelativeTime should return a relative time in months from a string',
                code: 'getRelativeTime("2025-10-01")',
                expected: '2 months ago'
            },
            {
                title: 'getRelativeTime should return a relative time in weeks from a string',
                code: 'getRelativeTime("2025-11-25")',
                expected: 'last week'
            },
            {
                title: 'getRelativeTime should return a relative time in days from a string',
                code: 'getRelativeTime("2025-11-29")',
                expected: '2 days ago'
            },
            {
                title: 'getRelativeTime should return a relative time in hours from a string',
                code: 'getRelativeTime("2025-11-30T23:00")',
                expected: '1 hour ago'
            },
            {
                title: 'getRelativeTime should return a relative time in minutes from a string',
                code: 'getRelativeTime("2025-11-30T23:55")',
                expected: '5 minutes ago'
            },
            {
                title: 'getRelativeTime should return a relative time in seconds from a string',
                code: 'getRelativeTime("2025-11-30T23:59:30")',
                expected: '30 seconds ago'
            },
            // getRelativeTime in the future
            {
                title: 'getRelativeTime should return a relative time in years from a date',
                code: 'getRelativeTime(new Date("2026-12-01"))',
                expected: 'next year'
            },
            {
                title: 'getRelativeTime should return a relative time in years from a date and capitalized',
                code: 'getRelativeTime(new Date("2026-12-01"), true)',
                expected: 'Next year'
            },
            {
                title: 'getRelativeTime should return a relative time in months from a date',
                code: 'getRelativeTime(new Date("2026-02-01"))',
                expected: 'in 2 months'
            },
            {
                title: 'getRelativeTime should return a relative time in months from a date and capitalized',
                code: 'getRelativeTime(new Date("2026-02-01"), true)',
                expected: 'In 2 months'
            },
            {
                title: 'getRelativeTime should return a relative time in weeks from a date',
                code: 'getRelativeTime(new Date("2025-12-14"))',
                expected: 'in 2 weeks'
            },
            {
                title: 'getRelativeTime should return a relative time in days from a date',
                code: 'getRelativeTime(new Date("2025-12-04"))',
                expected: 'in 3 days'
            },
            {
                title: 'getRelativeTime should return a relative time in hours from a date',
                code: 'getRelativeTime(new Date("2025-12-01T05:00"))',
                expected: 'in 5 hours'
            },
            {
                title: 'getRelativeTime should return a relative time in hours from a date and capitalized',
                code: 'getRelativeTime(new Date("2025-12-01T05:00"), true)',
                expected: 'In 5 hours'
            },
            {
                title: 'getRelativeTime should return a relative time in minutes from a date',
                code: 'getRelativeTime(new Date("2025-12-01T00:03"))',
                expected: 'in 3 minutes'
            },
            {
                title: 'getRelativeTime should return a relative time in seconds from a date',
                code: 'getRelativeTime(new Date("2025-12-01T00:00:30"))',
                expected: 'in 30 seconds'
            }
        ].forEach(({ title, code, expected }): void => {

            test(title, async ({ page }) => {

                await page.clock.setFixedTime(new Date('2025-12-01T00:00'));

                await fulfillJson(
                    page,
                    {
                        order: [
                            {
                                ...item,
                                on_click: {
                                    action: 'javascript',
                                    code: `
                                        console.log(
                                            "===> " + ${code}
                                        );
                                    `
                                }
                            }
                        ]
                    }
                );

                await navigateHome(page);

                getSidebarItem(page, '#').click();

                await waitForLogMessage(page, `===> ${expected}`);

            });

        });

        [
            // formatDateAsync
            {
                title: 'formatDateAsync should resolve to a formatted date from a string',
                code: 'formatDateAsync("2025-12-01")',
                expected: 'December 1, 2025'
            },
            // formatDateTimeAsync
            {
                title: 'formatDateTimeAsync should resolve to a formatted date with time form a string',
                code: 'formatDateTimeAsync("2025-12-01T15:35")',
                expected: 'December 1, 2025 at 3:35 PM'
            },
            // formatTimeAsync
            {
                title: 'formatTimeAsync should resolve to a formatted time form a time string',
                code: 'formatTimeAsync("01:05")',
                expected: '1:05 AM'
            },
            // getRelativeTimeAsync in the past
            {
                title: 'getRelativeTimeAsync should resolve to a relative time in years from a string',
                code: 'getRelativeTimeAsync("2024-12-01")',
                expected: 'last year'
            },
            // getRelativeTimeAsync in the future
            {
                title: 'getRelativeTimeAsync should resolve to a relative time in years from a date',
                code: 'getRelativeTimeAsync(new Date("2026-12-01"))',
                expected: 'next year'
            }
        ].forEach(({ title, code, expected }): void => {

            test(title, async ({ page }) => {

                await page.clock.setFixedTime(new Date('2025-12-01T00:00'));

                await fulfillJson(
                    page,
                    {
                        order: [
                            {
                                ...item,
                                on_click: {
                                    action: 'javascript',
                                    code: `
                                        ${code}.then((result) => {
                                            console.log("===> " + result);
                                        });
                                    `
                                }
                            }
                        ]
                    }
                );

                await navigateHome(page);

                getSidebarItem(page, '#').click();

                await waitForLogMessage(page, `===> ${expected}`);

            });

        });

    });

});