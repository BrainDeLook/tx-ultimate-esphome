#pragma once
#include "esphome/components/wifi/wifi_component.h"
#include <esp_partition.h>
#include <esp_mac.h>
#include <esp_crc.h>
#include <cstring>

namespace esphome::tx_identity {
// Written once via UART. OTA writes only the inactive application partition.
struct Profile {
  char signature[8];
  uint8_t mac[6];
  uint8_t reserved[2];
  uint8_t noise[32];
  char hotspot[24];
  uint32_t checksum;
};
static_assert(sizeof(Profile)==76);
inline Profile profile{};
template<typename OTA> inline void configure(wifi::WiFiComponent *radio, OTA *ota) {
  const auto *p=esp_partition_find_first(ESP_PARTITION_TYPE_DATA, ESP_PARTITION_SUBTYPE_ANY,"tx_keys");
  uint8_t mac[6];
  if (!p || esp_partition_read(p,0,&profile,sizeof(profile))!=ESP_OK ||
      esp_read_mac(mac,ESP_MAC_WIFI_STA)!=ESP_OK ||
      memcmp(profile.signature,"TX17KEYS",8) || memcmp(profile.mac,mac,6) ||
      esp_crc32_le(0,reinterpret_cast<const uint8_t*>(&profile),72)!=profile.checksum) {
    ESP_LOGE("tx_identity","Missing or invalid provisioning data. Use the USB installer.");
    while(true) delay(1000);
  }
  auto ap=radio->get_ap();
  ap.set_password(std::string(profile.hotspot,sizeof(profile.hotspot)));
  radio->set_ap(ap);
  ota->set_noise_psk(profile.noise);
}
} // namespace esphome::tx_identity
