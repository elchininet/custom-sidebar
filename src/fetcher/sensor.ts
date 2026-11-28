import { Config, HomeAsssistantExtended } from '@types';
import {
    CONFIG_SENSOR_NAME,
    CUSTOM_ELEMENT,
    MAX_ATTEMPTS,
    NAMESPACE,
    RETRY_DELAY
} from '@constants';
import { PromisableOptions, getPromisableResult } from 'get-promisable-result';
import { validateConfig } from '@validators';

export const fetchConfig = async (): Promise<Config> => {
    const errorNotFound = `${NAMESPACE}: Config sensor not found.`;
    const errorSuffix = `Make sure you have a valid ${CONFIG_SENSOR_NAME} in command_line > sensor in your config.`;
    const promisableOptions: PromisableOptions = {
        retries: MAX_ATTEMPTS,
        delay: RETRY_DELAY
    };
    const homeAssistant = await getPromisableResult<HomeAsssistantExtended | null>(
        () => document.querySelector<HomeAsssistantExtended>(CUSTOM_ELEMENT.HOME_ASISTANT),
        (element: HomeAsssistantExtended | null) => !!element,
        promisableOptions
    );
    return await getPromisableResult<Config>(
        () => homeAssistant?.hass?.states?.[CONFIG_SENSOR_NAME]?.attributes.config,
        (config: Config | undefined) => !!config,
        promisableOptions
    )
        .then((config: Config | undefined) => {
            if (config) {
                if (config.id?.startsWith('example')) {
                    console.warn(`${NAMESPACE}: You seem to be using the example configuration.`);
                }
                validateConfig(config);
                return config;
            } else {
                throw Error(`${errorNotFound}\n${errorSuffix}`);
            }
        })
        .catch((error: unknown) => {
            throw Error(`${errorNotFound}: ${error}`);
        });
};