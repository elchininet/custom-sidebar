import { test } from 'playwright-test-coverage';
import { SidebarMode } from '../src/types';
import { ALLOWED_UNITS, NAMESPACE } from '../src/constants';
import { BASE_NAME } from './constants';
import {
    fulfillJson,
    noCacheRoute,
    waitForWarning,
    waithForError
} from './utilities';

const ERROR_PREFIX = `${NAMESPACE}: SyntaxError: Invalid configuration`;
const WIDTH_ERROR_FORMAT_SUFFIX = `You need to provide a number followed by one of the allowed units (${ALLOWED_UNITS.join(', ')}) or a CSS calc function`;

interface TestSuit {
    title: string;
    json: Record<string, unknown>;
    error?: string;
    warning?: string;
}

test.beforeEach(noCacheRoute);

const runErrorTests = (tests: TestSuit[]): void => {

    tests.forEach(({ title, json, error, warning }): void => {

        test(title, async ({ page }) => {

            await fulfillJson(page, json);

            await page.goto('/');

            if (error) {
                await waithForError(page, error);
            }

            if (warning) {
                await waitForWarning(page, warning);
            }

        });

    });

};

test.describe('main options', () => {

    runErrorTests([
        {
            title: 'should throw an error if it has a malformed title option',
            json: {
                title: ['Custom Title']
            },
            error: `${ERROR_PREFIX}, "title" property should be a string`
        },
        {
            title: 'should throw an error if it has a malformed title_color option',
            json: {
                title_color: 0xFF0000
            },
            error: `${ERROR_PREFIX}, "title_color" property should be a string`
        },
        {
            title: 'should throw an error if it has a malformed subtitle option',
            json: {
                subtitle: /Subtitle/
            },
            error: `${ERROR_PREFIX}, "subtitle" property should be a string`
        },
        {
            title: 'should throw an error if it has a malformed subtitle_color option',
            json: {
                subtitle_color: 981234
            },
            error: `${ERROR_PREFIX}, "subtitle_color" property should be a string`
        },
        {
            title: 'should throw an error if it has a malformed sidebar_button_color option',
            json: {
                sidebar_button_color: 100000
            },
            error: `${ERROR_PREFIX}, "sidebar_button_color" property should be a string`
        },
        {
            title: 'should throw an error if it has a malformed sidebar_button_color_hover option',
            json: {
                sidebar_button_color_hover: 0x56
            },
            error: `${ERROR_PREFIX}, "sidebar_button_color_hover" property should be a string`
        },
        {
            title: 'should throw an error if it has a malformed sidebar_button_background_hover option',
            json: {
                sidebar_button_background_hover: 0x999
            },
            error: `${ERROR_PREFIX}, "sidebar_button_background_hover" property should be a string`
        },
        {
            title: 'should throw an error if it has a malformed sidebar_button_background_hover_opacity option',
            json: {
                sidebar_button_background_hover_opacity: [100, 200]
            },
            error: `${ERROR_PREFIX}, "sidebar_button_background_hover_opacity" property should be a number or a string`
        },
        {
            title: 'should throw an error if it has a malformed sidebar_border_color option',
            json: {
                sidebar_border_color: false
            },
            error: `${ERROR_PREFIX}, "sidebar_border_color" property should be a string`
        },
        {
            title: 'should throw an error if it has an invalid "sidebar_editable" option',
            json: {
                sidebar_editable: { editable: true }
            },
            error: `${ERROR_PREFIX}, "sidebar_editable" property should be a boolean or a string`
        },
        {
            title: 'should throw an error if it has wrong sidebar_mode option',
            json: {
                sidebar_mode: 'non_valid'
            },
            error: `${ERROR_PREFIX}, "sidebar_mode" property should be ${SidebarMode.HIDDEN}, ${SidebarMode.NARROW} or ${SidebarMode.EXTENDED}`
        },
        {
            title: 'should throw an error if it has a malformed selection_opacity option',
            json: {
                selection_opacity: [100]
            },
            error: `${ERROR_PREFIX}, "selection_opacity" property should be a number or a string`
        },
        {
            title: 'should throw an error if the "hide_all" property is not a boolean',
            json: {
                hide_all: 'true'
            },
            error: `${ERROR_PREFIX}, "hide_all" property should be a boolean`
        },
        {
            title: 'should throw an error if it has a malformed styles option',
            json: {
                styles: {
                    body: {
                        color: 'red'
                    }
                }
            },
            error: `${ERROR_PREFIX}, "styles" property should be a string`
        },
        {
            title: 'should throw an error if the width property is not a number, a string or an object',
            json: {
                width: [100, 200]
            },
            error: `${ERROR_PREFIX}, "width" property should be a number, a string or an object`
        },
        {
            title: 'should throw an error if the width property as a string has an invalid format',
            json: {
                width: '100pt'
            },
            error: `${ERROR_PREFIX}, "width" property has an invalid format. ${WIDTH_ERROR_FORMAT_SUFFIX}`
        },
        {
            title: 'should throw an error if the width property as an object do not have the allowed properties',
            json: {
                width: {
                    size: 100
                }
            },
            error: `${ERROR_PREFIX}, if "width" property is an object it should have an "extended" or a "hidden" property`
        },
        {
            title: 'should throw an error if the width.extended property is not a number or a string',
            json: {
                width: {
                    extended: { size: 100 }
                }
            },
            error: `${ERROR_PREFIX}, "width.extended" property should be a number or a string`
        },
        {
            title: 'should throw an error if the width.extended property has an invalid format',
            json: {
                width: {
                    extended: '400cm'
                }
            },
            error: `${ERROR_PREFIX}, "width.extended" property has an invalid format. ${WIDTH_ERROR_FORMAT_SUFFIX}`
        },
        {
            title: 'should throw an error if the width.hidden property is not a number or a string',
            json: {
                width: {
                    hidden: { size: 100 }
                }
            },
            error: `${ERROR_PREFIX}, "width.hidden" property should be a number or a string`
        },
        {
            title: 'should throw an error if the width.hidden property has an invalid format',
            json: {
                width: {
                    hidden: '400dm'
                }
            },
            error: `${ERROR_PREFIX}, "width.hidden" property has an invalid format. ${WIDTH_ERROR_FORMAT_SUFFIX}`
        },
        {
            title: 'should throw an error if the order property is not an array',
            json: {
                order: {}
            },
            error: `${ERROR_PREFIX}, "order" property should be an array`
        },
        {
            title: 'should throw an error if the default_path property is not a string',
            json: {
                default_path: true
            },
            error: `${ERROR_PREFIX}, "default_path" property should be a string`
        },
        {
            title: 'should throw a warning if the default_path property does not start with "/"',
            json: {
                default_path: 'https://google.com'
            },
            warning: `${NAMESPACE}: ignoring default_path property "https://google.com" as it doesn't start with "/".`
        },
        {
            title: 'should throw a warning if the default_path property as a JavaScript template does not start with "/"',
            json: {
                default_path: '[[[ return "https://google.com/javascript" ]]]'
            },
            warning: `${NAMESPACE}: ignoring default_path property "https://google.com/javascript" as it doesn't start with "/".`
        },
        {
            title: 'should throw a warning if the default_path property as a Jinja template does not start with "/"',
            json: {
                default_path: '{{ "https://google.com/jinja" }}'
            },
            warning: `${NAMESPACE}: ignoring default_path property "https://google.com/jinja" as it doesn't start with "/".`
        },
        {
            title: 'should throw an error if the default_path_allowlist property is not an array',
            json: {
                default_path_allowlist: {
                    '/config': true
                }
            },
            error: `${ERROR_PREFIX}, "default_path_allowlist" property should be an array`
        },
        {
            title: 'should throw an error if any of the items in the default_path_allowlist property is not a string',
            json: {
                default_path_allowlist: [
                    '/config/*',
                    [
                        '/lovelace'
                    ]
                ]
            },
            error: `${ERROR_PREFIX}, each item of the array "default_path_allowlist" should be a string. Index 1 is not a string.`
        },
        {
            title: 'should throw an error if the js_variables property is not an object',
            json: {
                js_variables: [1, 'two', true]
            },
            error: `${ERROR_PREFIX}, "js_variables" property should be an object`
        },
        {
            title: 'should throw an error if the js_variables property contains a non valid variable',
            json: {
                js_variables: {
                    TEST_1: 3,
                    TEST_2: null
                }
            },
            error: `${ERROR_PREFIX}, "js_variables: TEST_2" has a wrong type [object Null]`
        },
        {
            title: 'should throw an error if the js_variables property contains a non valid variable in a nested array',
            json: {
                js_variables: {
                    TEST_1: 3,
                    TEST_2: {
                        NESTED: [1, 'two', null, 4]
                    }
                }
            },
            error: `${ERROR_PREFIX}, "js_variables: TEST_2 > NESTED > [2]" has a wrong type [object Null]`
        },
        {
            title: 'should throw an error if the js_variables property contains a non valid variable in a nested object',
            json: {
                js_variables: {
                    TEST_1: 3,
                    TEST_2: {
                        NESTED: [
                            'one',
                            2,
                            {
                                NESTED_OBJECT_PROP1: 100,
                                NESTED_OBJECT_PROP3: null
                            }
                        ]
                    }
                }
            },
            error: `${ERROR_PREFIX}, "js_variables: TEST_2 > NESTED > [2] > NESTED_OBJECT_PROP3" has a wrong type [object Null]`
        },
        {
            title: 'should throw a warning if the js_variables property contains templates',
            json: {
                js_variables: {
                    TEST_1: 'TEST_1',
                    TEST_2: '[[[ return 3; ]]]'
                }
            },
            warning: '"js_variables" property should not have templates. "TEST_2" seems to be a template'
        },
        {
            title: 'should throw a warning if the js_variables property contains templates in a nested array',
            json: {
                js_variables: {
                    TEST_1: 'TEST_1',
                    TEST_2: [1, 'two', 3, '[[[ return 3; ]]]', 5]
                }
            },
            warning: '"js_variables" property should not have templates. "TEST_2 > [3]" seems to be a template'
        },
        {
            title: 'should throw a warning if the js_variables property contains templates in a nested object',
            json: {
                js_variables: {
                    TEST_1: 'TEST_1',
                    TEST_2: {
                        NESTED: [
                            1,
                            'two',
                            3,
                            {
                                NESTED_OBJECT_PROP1: 100,
                                NESTED_OBJECT_PROP3: '[[[ return 3; ]]]'
                            },
                            5
                        ]
                    }
                }
            },
            warning: '"js_variables" property should not have templates. "TEST_2 > NESTED > [3] > NESTED_OBJECT_PROP3" seems to be a template'
        },
        {
            title: 'should throw an error if the js_refs property is not an object',
            json: {
                js_refs: [1, 'two', true]
            },
            error: `${ERROR_PREFIX}, "js_refs" property should be an object`
        },
        {
            title: 'should throw an error if the js_refs property contains a non valid variable',
            json: {
                js_refs: {
                    TEST_1: 3,
                    TEST_2: null
                }
            },
            error: `${ERROR_PREFIX}, "js_refs: TEST_2" has a wrong type [object Null]`
        },
        {
            title: 'should throw an error if the js_refs property contains a non valid variable in a nested array',
            json: {
                js_refs: {
                    TEST_1: 3,
                    TEST_2: {
                        NESTED: [1, 'two', null, 4]
                    }
                }
            },
            error: `${ERROR_PREFIX}, "js_refs: TEST_2 > NESTED > [2]" has a wrong type [object Null]`
        },
        {
            title: 'should throw an error if the js_refs property contains a non valid variable in a nested object',
            json: {
                js_refs: {
                    TEST_1: 3,
                    TEST_2: {
                        NESTED: [
                            'one',
                            2,
                            {
                                NESTED_OBJECT_PROP1: 100,
                                NESTED_OBJECT_PROP3: null
                            }
                        ]
                    }
                }
            },
            error: `${ERROR_PREFIX}, "js_refs: TEST_2 > NESTED > [2] > NESTED_OBJECT_PROP3" has a wrong type [object Null]`
        },
        {
            title: 'should throw a warning if the js_refs property contains templates',
            json: {
                js_refs: {
                    TEST_1: 'TEST_1',
                    TEST_2: '[[[ return 3; ]]]'
                }
            },
            warning: '"js_refs" property should not have templates. "TEST_2" seems to be a template'
        },
        {
            title: 'should throw a warning if the js_refs property contains templates in a nested array',
            json: {
                js_refs: {
                    TEST_1: 'TEST_1',
                    TEST_2: [1, 'two', 3, '[[[ return 3; ]]]', 5]
                }
            },
            warning: '"js_refs" property should not have templates. "TEST_2 > [3]" seems to be a template'
        },
        {
            title: 'should throw a warning if the js_refs property contains templates in a nested object',
            json: {
                js_refs: {
                    TEST_1: 'TEST_1',
                    TEST_2: {
                        NESTED: [
                            1,
                            'two',
                            3,
                            {
                                NESTED_OBJECT_PROP1: 100,
                                NESTED_OBJECT_PROP3: '[[[ return 3; ]]]'
                            },
                            5
                        ]
                    }
                }
            },
            warning: '"js_refs" property should not have templates. "TEST_2 > NESTED > [3] > NESTED_OBJECT_PROP3" seems to be a template'
        },
        {
            title: 'should throw an error if the jinja_variables property is not an object',
            json: {
                jinja_variables: 'var test = 1'
            },
            error: `${ERROR_PREFIX}, "jinja_variables" property should be an object`
        },
        {
            title: 'should throw an error if the jinja_variables property contains a non valid variable',
            json: {
                jinja_variables: {
                    TEST_1: 'TEST_1',
                    TEST_2: null
                }
            },
            error: `${ERROR_PREFIX}, "jinja_variables: TEST_2" has a wrong type [object Null]`
        },
        {
            title: 'should throw an error if the jinja_variables property contains a non valid variable in a nested array',
            json: {
                jinja_variables: {
                    TEST_1: 3,
                    TEST_2: {
                        NESTED: [1, 'two', null, 4]
                    }
                }
            },
            error: `${ERROR_PREFIX}, "jinja_variables: TEST_2 > NESTED > [2]" has a wrong type [object Null]`
        },
        {
            title: 'should throw an error if the jinja_variables property contains a non valid variable in a nested object',
            json: {
                jinja_variables: {
                    TEST_1: 3,
                    TEST_2: {
                        NESTED: [
                            'one',
                            2,
                            {
                                NESTED_OBJECT_PROP1: 100,
                                NESTED_OBJECT_PROP3: null
                            }
                        ]
                    }
                }
            },
            error: `${ERROR_PREFIX}, "jinja_variables: TEST_2 > NESTED > [2] > NESTED_OBJECT_PROP3" has a wrong type [object Null]`
        },
        {
            title: 'should throw a warning if the jinja_variables property contains templates',
            json: {
                jinja_variables: {
                    TEST_1: '{{ states("sun.sun") }}',
                    TEST_2: 'TEST_2'
                }
            },
            warning: '"jinja_variables" property should not have templates. "TEST_1" seems to be a template'
        },
        {
            title: 'should throw a warning if the jinja_variables property contains templates in a nested array',
            json: {
                jinja_variables: {
                    TEST_1: 'TEST_1',
                    TEST_2: [1, 'two', 3, '{{ states("sun.sun") }}', 5]
                }
            },
            warning: '"jinja_variables" property should not have templates. "TEST_2 > [3]" seems to be a template'
        },
        {
            title: 'should throw a warning if the jinja_variables property contains templates in a nested object',
            json: {
                jinja_variables: {
                    TEST_1: 'TEST_1',
                    TEST_2: {
                        NESTED: [
                            1,
                            'two',
                            3,
                            {
                                NESTED_OBJECT_PROP1: 100,
                                NESTED_OBJECT_PROP3: '{{ states("sun.sun") }}'
                            },
                            5
                        ]
                    }
                }
            },
            warning: '"jinja_variables" property should not have templates. "TEST_2 > NESTED > [3] > NESTED_OBJECT_PROP3" seems to be a template'
        },
        {
            title: 'should throw an error if the partials property is not an object',
            json: {
                partials: ['partial']
            },
            error: `${ERROR_PREFIX}, "partials" property should be an object`
        },
        {
            title: 'should throw an error if a partial inside the partials property is not a string',
            json: {
                partials: {
                    partial_1: 'partial_1',
                    partial_2: 100
                }
            },
            error: `${ERROR_PREFIX}, "partials" should be an object with strings. The partial partial_2 is not a string`
        },
        {
            title: 'should warn about a non existent partial with a JavaScript template',
            json: {
                partials: {
                    my_partial: 'const title = "Title"'
                },
                title: `[[[
                    @partial your_partial
                    return 'Title';
                ]]]`
            },
            warning: `${NAMESPACE}: partial your_partial doesn't exist`
        },
        {
            title: 'should throw an error if there is a circular partial dependency in a JavaScript template',
            json: {
                partials: {
                    my_title: `
                        @partial my_partial
                        const title = "Title"
                    `,
                    my_partial: `
                        @partial my_title
                        const myTitle = title.toUpperCase();
                    `
                },
                title: `[[[
                    @partial my_partial
                    return myTitle;
                ]]]`
            },
            error: `${NAMESPACE}: circular partials dependency my_partial > my_title > my_partial`
        },
        {
            title: 'should warn about a non existent partial with a Jinja template',
            json: {
                partials: {
                    my_partial: '{% set title = "Title" %}'
                },
                title: `
                    @partial your_partial
                    {{ title }}
                `
            },
            warning: `${NAMESPACE}: partial your_partial doesn't exist`
        },
        {
            title: 'should throw an error if there is a circular partial dependency in a Jinja template',
            json: {
                partials: {
                    my_title: `
                        @partial my_partial
                        {% set title = "Title" %}
                    `,
                    my_partial: `
                        @partial my_title
                        {% set myTitle = title | upper %};
                    `
                },
                title: `
                    @partial my_partial
                    {{ myTitle }}
                `
            },
            error: `${NAMESPACE}: circular partials dependency my_partial > my_title > my_partial`
        },
        {
            title: 'should throw an error with a malformed "extend_from"',
            json: {
                title: 'Custom Title',
                extend_from: {
                    name: 'something'
                }
            },
            error: `${ERROR_PREFIX}, "extend_from" property should be a string or an array of strings`
        },
        {
            title: 'should throw an error if "extend_from" is used with "base" in the main config',
            json: {
                title: 'Custom Title',
                extend_from: 'base'
            },
            error: `${ERROR_PREFIX}, error in main config: "entend_from" can only be "base" in exceptions`
        },
        {
            title: 'should throw an error if the main config tries to extend but there is no "extendable_configs"',
            json: {
                extend_from: 'title'
            },
            error: `${ERROR_PREFIX}, error in main config: "title" doesn't exist in "extendable_configs"`
        },
        {
            title: 'should throw an error if the main config extends from a non-existent extendable config',
            json: {
                extendable_configs: {
                    test: {
                        title: 'Custom Title'
                    }
                },
                extend_from: [
                    'test',
                    'title'
                ]
            },
            error: `${ERROR_PREFIX}, error in main config: "title" doesn't exist in "extendable_configs"`
        },
        {
            title: 'should throw an error if the extendable config contains an unexistent extend_from',
            json: {
                extendable_configs: {
                    colors: {
                        icon_color: 'red'
                    },
                    test: {
                        title: 'Custom Title',
                        extend_from: [
                            'colors',
                            'users'
                        ]
                    },
                    users: {
                        sidebar_editable: false,
                        extend_from: 'non_existent'
                    }
                }
            },
            error: `${ERROR_PREFIX}, error in "users": "non_existent" doesn't exist in "extendable_configs"`
        },
        {
            title: 'should throw an error if an extendable config extends from base',
            json: {
                extendable_configs: {
                    test: {
                        title: 'Custom Title',
                        extend_from: 'base'
                    }
                }
            },
            error: `${ERROR_PREFIX}, error in extendable config "test": "entend_from" can only be "base" in exceptions`
        },
        {
            title: 'should throw an error if the initial extendable config is found in a circular dependecney',
            json: {
                extendable_configs: {
                    colorful: {
                        icon_color: 'red',
                        extend_from: [
                            'users',
                            'admins'
                        ]
                    },
                    test: {
                        title: 'Custom Title',
                        extend_from: 'colorful'
                    },
                    users: {
                        sidebar_editable: false
                    },
                    admins: {
                        menu_background: 'blue',
                        extend_from: 'test'
                    }
                }
            },
            error: `${ERROR_PREFIX}, circular extend dependency detected in "colorful > admins > test > colorful"`
        },
        {
            title: 'should throw an error if an intermediate extendable config is found in a circular dependecney',
            json: {
                extendable_configs: {
                    colorful: {
                        icon_color: 'red',
                        extend_from: [
                            'admins',
                            'users'
                        ]
                    },
                    test: {
                        title: 'Custom Title',
                        extend_from: 'admins'
                    },
                    users: {
                        sidebar_editable: false
                    },
                    admins: {
                        menu_background: 'blue',
                        extend_from: 'test'
                    }
                }
            },
            error: `${ERROR_PREFIX}, circular extend dependency detected in "colorful > admins > test > admins"`
        },
        {
            title: 'should throw an error if analytics object is not a boolean or an object',
            json: {
                analytics: [
                    'sidebar_item_clicked',
                    'panel_visited'
                ]
            },
            error: `${ERROR_PREFIX}, "analytics" should be a boolean or an object`
        },
        {
            title: 'should throw an error if one of the properties inside analytics is not a boolean',
            json: {
                analytics: {
                    sidebar_item_clicked: true,
                    panel_visited: 1
                }
            },
            error: `${ERROR_PREFIX}, "analytics" "panel_visited" property should be a boolean`
        }
    ]);

});

test.describe('order item property', () => {

    runErrorTests([
        {
            title: 'should throw an error if any item in the order option doesn\'t have an "item" property',
            json: {
                order: [
                    {
                        item: 'config'
                    },
                    {
                        name: 'dev'
                    }
                ]
            },
            error: `${ERROR_PREFIX}, every item in an "order" array should have an "item" property`
        },
        {
            title: 'should throw an error if the "item" property is not a string',
            json: {
                order: [
                    {
                        item: 'config'
                    },
                    {
                        item: ['dev']
                    }
                ]
            },
            error: `${ERROR_PREFIX} in dev, "item" property should be a string`
        },
        {
            title: 'should throw an error if the "divider" property is not a boolean or a string',
            json: {
                order: [
                    {
                        item: 'config',
                        divider: ['true']
                    }
                ]
            },
            error: `${ERROR_PREFIX} in config, "divider" property should be a boolean or a string`
        },
        {
            title: 'should throw an error if the "divider_color" property is not a string',
            json: {
                order: [
                    {
                        item: 'config',
                        divider_color: false
                    }
                ]
            },
            error: `${ERROR_PREFIX} in config, "divider_color" property should be a string`
        },
        {
            title: 'should throw an error if a new item doesn\'t have an "href" or an "on_click" property',
            json: {
                order: [
                    {
                        item: 'config'
                    },
                    {
                        item: 'dev',
                        new_item: true
                    }
                ]
            },
            error: `${ERROR_PREFIX} in dev, if you set "new_item" as "true", it is necessary an "href" or an "on_click "property`
        },
        {
            title: 'should throw an error if the "href" property in a new item is not a string',
            json: {
                order: [
                    {
                        item: 'config'
                    },
                    {
                        item: 'dev',
                        new_item: true,
                        href: []
                    }
                ]
            },
            error: `${ERROR_PREFIX} in dev, "href" property should be a string`
        },
        {
            title: 'should throw an error if a new item doesn\'t have an "icon" property',
            json: {
                order: [
                    {
                        item: 'config'
                    },
                    {
                        item: 'dev',
                        new_item: true,
                        href: '/dev'
                    }
                ]
            },
            error: `${ERROR_PREFIX} in dev, if you set "new_item" as "true", "icon" property is necessary`
        },
        {
            title: 'should throw an error if the "selection_opacity" of an item is not a number or a string',
            json: {
                order: [
                    {
                        item: 'config',
                        selection_opacity: { opacity: 1 }
                    }
                ]
            },
            error: `${ERROR_PREFIX} in config, "selection_opacity" property should be a number or a string`
        },
        {
            title: 'should throw an error if the "icon" property of a new icon is not a string',
            json: {
                order: [
                    {
                        item: 'config'
                    },
                    {
                        item: 'dev',
                        new_item: true,
                        href: '/dev',
                        icon: 5
                    }
                ]
            },
            error: `${ERROR_PREFIX} in dev, "icon" property should be a string`
        },
        {
            title: 'should throw an error if the hide property is not a boolean or a string',
            json: {
                order: [
                    {
                        item: 'history',
                        hide: [true]
                    }
                ]
            },
            error: `${ERROR_PREFIX} in history, "hide" property should be a boolean or a string`
        },
        {
            title: 'should throw an error if the attributes property is not a string or an object',
            json: {
                order: [
                    {
                        item: 'history',
                        attributes: [true]
                    }
                ]
            },
            error: `${ERROR_PREFIX} in history, the "attributes" parameter should be an object or a template string`
        },
        {
            title: 'should throw an error if the attributes property is a string but not a JavaScript template',
            json: {
                order: [
                    {
                        item: 'history',
                        attributes: 'not valid'
                    }
                ]
            },
            error: `${ERROR_PREFIX} in history, the "attributes" parameter as a string should be a JavaScript template`
        },
        {
            title: 'should throw an error if the attributes property contains a property which is not a string, a number or a boolean',
            json: {
                order: [
                    {
                        item: 'history',
                        attributes: {
                            prop1: 'pass',
                            prop2: ['fail']
                        }
                    }
                ]
            },
            error: `${ERROR_PREFIX} in history, the prop "prop2" in the attributes should be a string, a number or a boolean`
        },
        {
            title: 'should throw an error if the on_click property is not an object',
            json: {
                order: [
                    {
                        item: 'history',
                        on_click: true
                    }
                ]
            },
            error: `${ERROR_PREFIX} in history, "on_click" property should be an object`
        },
        {
            title: 'should throw an error if the on_click property contains a malformed action parameter',
            json: {
                order: [
                    {
                        item: 'history',
                        on_click: {
                            action: false
                        }
                    }
                ]
            },
            error: `${ERROR_PREFIX} in history, the "action" parameter should be a string`
        },
        {
            title: 'should throw an error if the on_click property contains a non-valid action parameter',
            json: {
                order: [
                    {
                        item: 'history',
                        on_click: {
                            action: 'custom_action'
                        }
                    }
                ]
            },
            error: `${ERROR_PREFIX} in history, the "action" parameter should be one of these values: navigate, call-service, javascript, open-dialog`
        },
        {
            title: 'should throw an error if the on_click property contains a navigate action with a malformed path paramater',
            json: {
                order: [
                    {
                        item: 'history',
                        on_click: {
                            action: 'navigate',
                            path: ['/lovelace']
                        }
                    }
                ]
            },
            error: `${ERROR_PREFIX} in history, the "path" parameter should be a string`
        },
        {
            title: 'should throw an error if the on_click property contains a navigate action with a malformed replace paramater',
            json: {
                order: [
                    {
                        item: 'history',
                        on_click: {
                            action: 'navigate',
                            path: '/lovelace',
                            replace: 'yes'
                        }
                    }
                ]
            },
            error: `${ERROR_PREFIX} in history, the "replace" parameter should be a boolean`
        },
        {
            title: 'should throw an error if the on_click property contains a call-service action with a malformed service parameter',
            json: {
                order: [
                    {
                        item: 'history',
                        on_click: {
                            action: 'call-service',
                            service: {
                                type: 'input_boolean.toggle'
                            }
                        }
                    }
                ]
            },
            error: `${ERROR_PREFIX} in history, the "service" parameter should be a string`
        },
        {
            title: 'should throw an error if the on_click property contains a call-service action with a malformed data parameter',
            json: {
                order: [
                    {
                        item: 'history',
                        on_click: {
                            action: 'call-service',
                            service: 'input_boolean.toggle',
                            data: ['light.my_light']
                        }
                    }
                ]
            },
            error: `${ERROR_PREFIX} in history, the "data" parameter needs to be an object`
        },
        {
            title: 'should throw an error if the on_click property contains a javascript action with a malformed code parameter',
            json: {
                order: [
                    {
                        item: 'history',
                        on_click: {
                            action: 'javascript',
                            script: 'console.log("yes")'
                        }
                    }
                ]
            },
            error: `${ERROR_PREFIX} in history, the "code" parameter should be a string`
        },
        {
            title: 'should throw an error if a base config option is found in order item',
            json: {
                order: [
                    {
                        item: 'activity',
                        partials: {
                            test: 'const a = "test";'
                        }
                    }
                ]
            },
            error: `${ERROR_PREFIX} in activity, "partials" option can only be placed in the main config`
        },
        {
            title: 'should throw an error if the section_header property is not a boolean',
            json: {
                order: [
                    {
                        new_item: true,
                        item: 'test',
                        section_header: 'true'
                    }
                ]
            },
            error: `${ERROR_PREFIX}, "section_header" property should be a boolean`
        },
        {
            title: 'should throw an error if the section_header property is set in an item without the new_item property',
            json: {
                order: [
                    {
                        item: 'test',
                        section_header: true
                    }
                ]
            },
            error: `${ERROR_PREFIX}, a section header item should be used only in an item with the "new_item" property set in true`
        },
        {
            title: 'should throw an error if the section_header property contains a non-allowed property',
            json: {
                order: [
                    {
                        new_item: true,
                        item: 'test',
                        section_header: true,
                        name: 'Test',
                        order: 2,
                        href: '/panel',
                        text_color: 'red'
                    }
                ]
            },
            error: `${ERROR_PREFIX}, property "href" is not allowed in a section header item`
        }
    ]);

});

test.describe('exceptions', () => {

    runErrorTests([
        {
            title: 'should throw an error if "exceptions" is not an array',
            json: {
                exceptions: {}
            },
            error: `${ERROR_PREFIX}, exceptions should be an array`
        },
        {
            title: 'should throw an error if it has a malformed "order" option',
            json: {
                exceptions: [
                    {
                        order: 100,
                        extend_from: BASE_NAME
                    }
                ]
            },
            error: `${ERROR_PREFIX}, exceptions "order" property should be an array`
        },
        {
            title: 'should throw an error if it has an invalid "title" option',
            json: {
                exceptions: [
                    {
                        title: ['Invalid title']
                    }
                ]
            },
            error: `${ERROR_PREFIX}, exceptions "title" property should be a string`
        },
        {
            title: 'should throw an error if it has a malformed sidebar_button_color option',
            json: {
                exceptions: [
                    {
                        sidebar_button_color: 100000
                    }
                ]
            },
            error: `${ERROR_PREFIX}, exceptions "sidebar_button_color" property should be a string`
        },
        {
            title: 'should throw an error if it has a malformed sidebar_button_color_hover option',
            json: {
                exceptions: [
                    {
                        sidebar_button_color_hover: 0x56
                    }
                ]
            },
            error: `${ERROR_PREFIX}, exceptions "sidebar_button_color_hover" property should be a string`
        },
        {
            title: 'should throw an error if it has a malformed sidebar_button_background_hover option',
            json: {
                exceptions: [
                    {
                        sidebar_button_background_hover: 0x999
                    }
                ]
            },
            error: `${ERROR_PREFIX}, exceptions "sidebar_button_background_hover" property should be a string`
        },
        {
            title: 'should throw an error if it has a malformed sidebar_button_background_hover_opacity option',
            json: {
                exceptions: [
                    {
                        sidebar_button_background_hover_opacity: [100, 200]
                    }
                ]
            },
            error: `${ERROR_PREFIX}, exceptions "sidebar_button_background_hover_opacity" property should be a number or a string`
        },
        {
            title: 'should throw an error if it has an invalid "sidebar_mode" option',
            json: {
                exceptions: [
                    {
                        sidebar_mode: 'non-valid'
                    }
                ]
            },
            error: `${ERROR_PREFIX}, exceptions "sidebar_mode" property should be ${SidebarMode.HIDDEN}, ${SidebarMode.NARROW} or ${SidebarMode.EXTENDED}`
        },
        {
            title: 'should throw an error if it has an invalid "sidebar_editable" option',
            json: {
                exceptions: [
                    {
                        sidebar_editable: NaN
                    }
                ]
            },
            error: `${ERROR_PREFIX}, exceptions "sidebar_editable" property should be a boolean or a string`
        },
        {
            title: 'should throw an error if it has an invalid "selection_opacity" option',
            json: {
                exceptions: [
                    {
                        selection_opacity: /opacity/
                    }
                ]
            },
            error: `${ERROR_PREFIX}, exceptions "selection_opacity" property should be a number or a string`
        },
        {
            title: 'should throw an error if it has an invalid "styles" option',
            json: {
                exceptions: [
                    {
                        styles: { body: 'display: none' }
                    }
                ]
            },
            error: `${ERROR_PREFIX}, exceptions "styles" property should be a string`
        },
        {
            title: 'should throw an error if the "is_admin" property is not a boolean',
            json: {
                exceptions: [
                    {
                        is_admin: 'true',
                        user: 'Test'
                    }
                ]
            },
            error: `${ERROR_PREFIX}, exceptions "is_admin" property should be a boolean`
        },
        {
            title: 'should throw an error if the "is_owner" property is not a boolean',
            json: {
                exceptions: [
                    {
                        is_owner: 'true',
                        user: 'Test'
                    }
                ]
            },
            error: `${ERROR_PREFIX}, exceptions "is_owner" property should be a boolean`
        },
        {
            title: 'should throw an error if it has a malformed "user" option',
            json: {
                exceptions: [
                    {
                        user: {}
                    }
                ]
            },
            error: `${ERROR_PREFIX}, exceptions "user" property should be a string or an array of strings`
        },
        {
            title: 'should throw an error if it has a malformed "not_user" option',
            json: {
                exceptions: [
                    {
                        not_user: {}
                    }
                ]
            },
            error: `${ERROR_PREFIX}, exceptions "not_user" property should be a string or an array of strings`
        },
        {
            title: 'should throw an error if it has a malformed "device" option',
            json: {
                exceptions: [
                    {
                        device: 5
                    }
                ]
            },
            error: `${ERROR_PREFIX}, exceptions "device" property should be a string or an array of strings`
        },
        {
            title: 'should throw an error if it has a malformed "not_device" option',
            json: {
                exceptions: [
                    {
                        not_device: NaN
                    }
                ]
            },
            error: `${ERROR_PREFIX}, exceptions "not_device" property should be a string or an array of strings`
        },
        {
            title: 'should throw an error if it has "user" and "no_user" parameters at the same time',
            json: {
                exceptions: [
                    {
                        user: 'ElChiniNet',
                        not_user: 'Palaus'
                    }
                ]
            },
            error: `${ERROR_PREFIX}, exceptions "user" and "not_user" properties cannot be used together`
        },
        {
            title: 'should throw an error if it has "device" and "not_device" parameters at the same time',
            json: {
                exceptions: [
                    {
                        device: ['iPhone'],
                        not_device: ['Android']
                    }
                ]
            },
            error: `${ERROR_PREFIX}, exceptions "device" and "not_device" properties cannot be used together`
        },
        {
            title: 'should throw an error if the "hide_all" property is not a boolean',
            json: {
                exceptions: [
                    {
                        hide_all: 'true',
                        user: 'ElChiniNet'
                    }
                ]
            },
            error: `${ERROR_PREFIX}, exceptions "hide_all" property should be a boolean`
        },
        {
            title: 'should throw an error if it not every item in "order" property has an "item" property',
            json: {
                exceptions: [
                    {
                        order: [
                            {
                                item: 'config'
                            },
                            {
                                name: 'dev'
                            }
                        ],
                        user: 'ElChiniNet'
                    }
                ]
            },
            error: `${ERROR_PREFIX}, every item in an "order" array should have an "item" property`
        },
        {
            title: 'should throw an error if the attributes property is not a string or an object',
            json: {
                exceptions: [
                    {
                        order: [
                            {
                                item: 'history',
                                attributes: [true]
                            }
                        ],
                        user: 'ElChiniNet'
                    }
                ]
            },
            error: `${ERROR_PREFIX} in history, the "attributes" parameter should be an object or a template string`
        },
        {
            title: 'should throw an error if the attributes property contains a property which is not a string, a number or a boolean',
            json: {
                exceptions: [
                    {
                        order: [
                            {
                                item: 'history',
                                attributes: {
                                    prop1: 'pass',
                                    prop2: ['fail']
                                }
                            }
                        ],
                        user: 'ElChiniNet'
                    }
                ]
            },
            error: `${ERROR_PREFIX} in history, the prop "prop2" in the attributes should be a string, a number or a boolean`
        },
        {
            title: 'should throw an error if an exceptions extends from a non-existent extendable config',
            json: {
                extendable_configs: {
                    test: {
                        title: 'Custom Title'
                    }
                },
                exceptions: [
                    {
                        user: 'Test',
                        extend_from: 'title'

                    }
                ]
            },
            error: `${ERROR_PREFIX}, error in exception: "title" doesn't exist in "extendable_configs"`
        },
        {
            title: 'should throw an error if a base config option is found in an exception',
            json: {
                exceptions: [
                    {
                        user: 'Test',
                        extendable_configs: {
                            test: {
                                title: 'Custom Title',
                                extend_from: 'base'
                            }
                        }
                    }
                ]
            },
            error: `${ERROR_PREFIX}, exceptions "extendable_configs" option can only be placed in the main config`
        },
        {
            title: 'should throw an error if the default_path property is not a string',
            json: {
                exceptions: [
                    {
                        user: 'Test',
                        default_path: {
                            path: '/config'
                        }
                    }
                ]
            },
            error: `${ERROR_PREFIX}, exceptions "default_path" property should be a string`
        },
        {
            title: 'should throw a warning if the default_path property does not start with "/"',
            json: {
                exceptions: [
                    {
                        user: 'Test',
                        default_path: 'http://localhost:8123/config'
                    }
                ]
            },
            warning: `${NAMESPACE}: ignoring default_path property "http://localhost:8123/config" as it doesn't start with "/".`
        },
        {
            title: 'should throw a warning if the default_path property as a JavaScript template does not start with "/"',
            json: {
                exceptions: [
                    {
                        user: 'Test',
                        default_path: '[[[ return "http://localhost:8123/javascript" ]]]'
                    }
                ]
            },
            warning: `${NAMESPACE}: ignoring default_path property "http://localhost:8123/javascript" as it doesn't start with "/".`
        },
        {
            title: 'should throw a warning if the default_path property as a Jinja template does not start with "/"',
            json: {
                exceptions: [
                    {
                        user: 'Test',
                        default_path: '{{ "http://localhost:8123/jinja" }}'
                    }
                ]
            },
            warning: `${NAMESPACE}: ignoring default_path property "http://localhost:8123/jinja" as it doesn't start with "/".`
        },
        {
            title: 'should throw an error if the default_path_allowlist property is not an array',
            json: {
                default_path_allowlist: {
                    '/config': true
                }
            },
            error: `${ERROR_PREFIX}, "default_path_allowlist" property should be an array`
        },
        {
            title: 'should throw an error if any of the items in the default_path_allowlist property is not a string',
            json: {
                default_path_allowlist: [
                    '/config/*',
                    [
                        '/lovelace'
                    ]
                ]
            },
            error: `${ERROR_PREFIX}, each item of the array "default_path_allowlist" should be a string. Index 1 is not a string.`
        },
        {
            title: 'should throw an error if a base config option is found in an exception order item',
            json: {
                exceptions: [
                    {
                        user: 'Test',
                        order: [
                            {
                                item: 'dashboard',
                                js_variables: {
                                    test: 'test'
                                }
                            }
                        ]
                    }
                ]
            },
            error: `${ERROR_PREFIX} in dashboard, "js_variables" option can only be placed in the main config`
        },
        {
            title: 'should throw an error if a matchers_conditions doesn\'t have a valid value',
            json: {
                exceptions: [
                    {
                        user: 'Test',
                        device: 'Chrome',
                        matchers_conditions: 'YES',
                        order: [
                            {
                                item: 'dashboard',
                                js_variables: {
                                    test: 'test'
                                }
                            }
                        ]
                    }
                ]
            },
            error: `${ERROR_PREFIX}, exceptions "matchers_conditions" property should be "AND" or "OR"`
        },
        {
            title: 'should throw an error if analytics object is not a boolean or an object',
            json: {
                exceptions: [
                    {
                        user: 'Test',
                        analytics: [
                            'sidebar_item_clicked',
                            'panel_visited'
                        ]
                    }
                ]
            },
            error: `${ERROR_PREFIX}, error in exception: "analytics" should be a boolean or an object`
        },
        {
            title: 'should throw an error if one of the properties inside analytics is not a boolean',
            json: {
                exceptions: [
                    {
                        user: 'Test',
                        analytics: {
                            sidebar_item_clicked: true,
                            panel_visited: 1
                        }
                    }
                ]
            },
            error: `${ERROR_PREFIX}, error in exception: "analytics" "panel_visited" property should be a boolean`
        },
        {
            title: 'should throw an error if the section_header property is not a boolean',
            json: {
                exceptions: [
                    {
                        user: 'Test',
                        order: [
                            {
                                new_item: true,
                                item: 'test',
                                section_header: 'true'
                            }
                        ]
                    }
                ]
            },
            error: `${ERROR_PREFIX}, "section_header" property should be a boolean`
        },
        {
            title: 'should throw an error if the section_header property is set in an item without the new_item property',
            json: {
                exceptions: [
                    {
                        user: 'Test',
                        order: [
                            {
                                item: 'test',
                                section_header: true
                            }
                        ]
                    }
                ]
            },
            error: `${ERROR_PREFIX}, a section header item should be used only in an item with the "new_item" property set in true`
        },
        {
            title: 'should throw an error if the section_header property contains a non-allowed property',
            json: {
                exceptions: [
                    {
                        user: 'Test',
                        order: [
                            {
                                new_item: true,
                                item: 'test',
                                section_header: true,
                                name: 'Test',
                                order: 2,
                                target: '_blank',
                                text_color: 'red'
                            }
                        ]
                    }
                ]
            },
            error: `${ERROR_PREFIX}, property "target" is not allowed in a section header item`
        }
    ]);

});