#pragma once
#include "esp_ota_ops.h"
#include "esp_system.h"
#include "esp_attr.h"

namespace tx86 {
// One warm restart only. Never write a success flag into persistent settings.
static RTC_NOINIT_ATTR uint32_t ota_target;
constexpr uint32_t ota_magic=0x54580000u;
inline void remember_update() {
  const auto *next=esp_ota_get_boot_partition();
  ota_target=next ? ota_magic | next->subtype : 0;
}
inline bool consume_update() {
  const uint32_t target=ota_target;
  ota_target=0;
  const auto *running=esp_ota_get_running_partition();
  return esp_reset_reason()==ESP_RST_SW && running && target==(ota_magic | running->subtype);
}
}
