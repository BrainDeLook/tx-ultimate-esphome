"""Provision Wi-Fi and encrypted OTA before ESPHome can enter safe mode."""
import esphome.codegen as cg
import esphome.config_validation as cv
from esphome.components import wifi
from esphome.components.esphome.ota import ESPHomeOTAComponent
from esphome.core import CORE, coroutine_with_priority

DEPENDENCIES = ["esp32", "api", "wifi", "ota"]
CONFIG_SCHEMA = cv.Schema({
    cv.Required("wifi_id"): cv.use_id(wifi.WiFiComponent),
    cv.Required("ota_id"): cv.use_id(ESPHomeOTAComponent),
})

@coroutine_with_priority(53)
async def to_code(config):
    radio = await cg.get_variable(config["wifi_id"])
    ota = await cg.get_variable(config["ota_id"])
    cg.add(cg.RawExpression(f"esphome::tx_identity::configure({radio}, {ota})"))

