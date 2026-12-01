import { expect, test } from 'playwright-test-coverage';
import { SELECTORS } from './constants';
import {
    noCacheRoute,
    waitForWarning,
    waithForError
} from './utilities';

const ERROR_PREFIX = 'custom-sidebar:';
const CONFIG_PATH = 'local/custom-sidebar-config.yaml*';

test.beforeEach(noCacheRoute);

test('if the configuration is not found it should throw an error', async ({ page }) => {

    await page.route(CONFIG_PATH, async route => {
        await route.fulfill({
            status: 404,
            contentType: 'text/plain',
            body: 'Not Found!'
        });
    });

    await page.goto('/');

    await waithForError(page, `${ERROR_PREFIX} Config file not found.\nMake sure you have a valid config in /config/www/custom-sidebar-config.yaml file.`);

});

test('if there is an error loading the configuration it should be thrown', async ({ page }) => {

    await page.route(CONFIG_PATH, async route => {
        await route.fulfill({
            status: 500,
            contentType: 'text/plain',
            body: 'Server error!'
        });
    });

    await page.goto('/');

    await waithForError(page, `${ERROR_PREFIX} Config file not found.\nMake sure you have a valid config in /config/www/custom-sidebar-config.yaml file.`);

});

test('if the configuration is malformed it should throw an error', async ({ page }) => {

    await page.route(CONFIG_PATH, async route => {
        await route.fulfill({
            body: `
            test:
            test:
            `
        });
    });

    await page.goto('/');

    await waithForError(page, `${ERROR_PREFIX} YAMLException: duplicated mapping key`);

});

test('if the id is in the configuration it should throw a warning', async ({ page }) => {

    await page.route(CONFIG_PATH, async route => {
        const json = { title: 'Custom Title', order: [], id: 'example'};
        await route.fulfill({ json });
    });

    await page.goto('/');

    await waitForWarning(page, `${ERROR_PREFIX} You seem to be using the example configuration.`);

});

for (const missing of [false, true]) {
    test(missing ? 'does not fall back when the private file is missing' : 'applies the private configuration without fetching the public file', async ({ page }) => {
        const publicRequests: string[] = [];
        await page.route(CONFIG_PATH, async route => {
            publicRequests.push(route.request().url());
            await route.fulfill({ json: { title: 'Public sidebar', order: [] } });
        });
        await page.routeWebSocket('**/api/websocket', socket => {
            const server = socket.connectToServer();
            socket.onMessage(message => {
                const { id, type } = JSON.parse(message.toString());
                if (type !== 'custom_sidebar_config/get') {
                    server.send(message);
                    return;
                }
                socket.send(JSON.stringify({
                    id,
                    type: 'result',
                    ...(missing
                        ? { success: false, error: { code: 'not_found', message: 'Private configuration file not found.' } }
                        : { success: true, result: 'title: Private sidebar\norder: []' })
                }));
            });
        });

        if (missing) {
            const error = waithForError(page, `${ERROR_PREFIX} Could not load the private configuration. Private configuration file not found.`);
            await page.goto('/');
            await error;
        } else {
            await page.goto('/');
            await expect(page.locator(SELECTORS.TITLE)).toContainText('Private sidebar');
        }
        expect(publicRequests).toEqual([]);
    });
}