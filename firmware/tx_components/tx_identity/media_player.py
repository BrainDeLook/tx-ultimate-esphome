"""Announcement input sharing the panel audio pipeline, with independent gain."""
import esphome.codegen as cg
import esphome.config_validation as cv
from esphome.components import media_player
from esphome.components.speaker.media_player import SpeakerMediaPlayer

NoticePlayer = cg.esphome_ns.namespace("speaker").class_("NoticePlayer", media_player.MediaPlayer)
CONFIG_SCHEMA = media_player.media_player_schema(NoticePlayer).extend({
    cv.Required("source_id"): cv.use_id(SpeakerMediaPlayer),
})

async def to_code(config):
    parent = await cg.get_variable(config["source_id"])
    await media_player.new_media_player(config, parent)
