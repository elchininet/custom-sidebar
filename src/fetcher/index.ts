import { load } from 'js-yaml';
import { Config } from '@types';
import {
    CONFIG_NAME,
    CONFIG_PATH,
    NAMESPACE
} from '@constants';
import { validateConfig } from '@validators';
import { getHassConnectionPromise, randomId } from '@utilities';

const fetchConfigYaml = async (): Promise<string> => {
    const { conn } = await getHassConnectionPromise();
    const connection = conn as typeof conn & {
        sendMessagePromise<T>(message: { type: string }): Promise<T>;
    };

    try {
        return await connection.sendMessagePromise<string>({ type: 'custom_sidebar_config/get' });
    } catch (error) {
        // Only installations without the companion integration use the public file.
        if (!(typeof error === 'object' && error && 'code' in error && error.code === 'unknown_command')) {
            const detail = typeof error === 'object' && error && 'message' in error
                ? ` ${error.message}`
                : '';
            throw Error(`${NAMESPACE}: Could not load the private configuration.${detail}`);
        }
    }

    const notFound = `${NAMESPACE}: Config file not found.\nMake sure you have a valid config in /config/www/${CONFIG_NAME}.yaml file.`;
    const response = await fetch(`${CONFIG_PATH}.yaml?hash=${randomId()}`, { cache: 'no-store' })
        .catch(() => { throw Error(notFound); });
    if (!response.ok) {
        throw Error(notFound);
    }
    return response.text();
};

export const fetchConfig = async (): Promise<Config> => {
    const yaml = await fetchConfigYaml();
    try {
        const config = load(yaml) as Config;
        if (config?.id?.startsWith('example')) {
            console.warn(`${NAMESPACE}: You seem to be using the example configuration.`);
        }
        validateConfig(config);
        return config;
    } catch (error) {
        throw Error(`${NAMESPACE}: ${error}`);
    }
};