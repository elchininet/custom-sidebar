"""Serve the Custom Sidebar configuration to signed-in Home Assistant users."""

from pathlib import Path
from typing import Any

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant
from homeassistant.helpers.typing import ConfigType

CONFIG_FILENAME = "custom-sidebar-config.yaml"


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Register the read-only configuration command."""
    websocket_api.async_register_command(hass, websocket_get_config)
    return True


@websocket_api.websocket_command({"type": "custom_sidebar_config/get"})
@websocket_api.async_response
async def websocket_get_config(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Read only the sidebar YAML from the private configuration directory."""
    path = Path(hass.config.path(CONFIG_FILENAME))
    try:
        yaml = await hass.async_add_executor_job(path.read_text, "utf-8")
    except FileNotFoundError:
        connection.send_error(msg["id"], "not_found", "Private configuration file not found.")
    except (OSError, UnicodeError):
        connection.send_error(msg["id"], "config_read_failed", "Could not read the private configuration file as UTF-8.")
    else:
        connection.send_result(msg["id"], yaml)
