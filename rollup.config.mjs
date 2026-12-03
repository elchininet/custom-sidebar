import typescript from '@rollup/plugin-typescript';
import json from '@rollup/plugin-json';
import terser from '@rollup/plugin-terser';
import { nodeResolve } from '@rollup/plugin-node-resolve';
import istanbul from 'rollup-plugin-istanbul';
import alias from '@rollup/plugin-alias';
import replace from '@rollup/plugin-replace';

const BUNDLE_REPLACER = '%BUNDLE%';

const bundlePlugins = [
    nodeResolve(),
    json(),
    typescript(),
    terser({
        output: {
            comments: false
        }
    })
];

export default [
    {
        plugins: bundlePlugins,
        input: 'src/checker.ts',
        output: {
            file: 'dist/custom-sidebar.js',
            format: 'iife'
        }
    },
    {
        plugins: [
            replace({
                [BUNDLE_REPLACER]: 'PUBLIC',
                preventAssignment: true,
                delimiters: ['', '']
            }),
            ...bundlePlugins
        ],
        input: 'src/custom-sidebar.ts',
        output: {
            file: 'dist/custom-sidebar-plugin-public.js',
            format: 'iife'
        }
    },
    {
        plugins: [
            replace({
                [BUNDLE_REPLACER]: 'SENSOR',
                preventAssignment: true,
                delimiters: ['', '']
            }),
            alias({
                entries: [
                    {
                        find: '@fetcher/public',
                        replacement: '@fetcher/sensor'
                    }
                ]
            }),
            ...bundlePlugins
        ],
        input: 'src/custom-sidebar.ts',
        output: {
            file: 'dist/custom-sidebar-plugin-sensor.js',
            format: 'iife'
        }
    },
    {
        plugins: [
            nodeResolve(),
            json(),
            typescript({
                compilerOptions: {
                    target: 'ES6',
                    removeComments: false,
                    outDir: undefined
                }
            }),
            istanbul({
                exclude: [
                    'node_modules/**/*',
                    'package.json'
                ]
            })
        ],
        input: 'src/custom-sidebar.ts',
        output: {
            file: '.hass/config/www/custom-sidebar-plugin.js',
            format: 'iife'
        }
    }
];