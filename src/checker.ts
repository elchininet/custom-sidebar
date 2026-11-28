import { getPromisableResult } from 'get-promisable-result';
import {
    MAX_ATTEMPTS,
    NAMESPACE,
    RETRY_DELAY
} from './constants/global';

getPromisableResult(
    () => window.CustomSidebar,
    (customSideBar: object) => !!customSideBar,
    {
        retries: MAX_ATTEMPTS,
        delay: RETRY_DELAY,
        shouldReject: false
    }
).then((sidebar) => {
    if (!sidebar) {
        throw Error(`${NAMESPACE}: you need to provide a configuration and add the plugin as a frontend > extra_module_url.\nCheck the documentation: https://elchininet.github.io/custom-sidebar/configuration/configuration-file`);
    }
});